# app/messaging/user_events.py
"""Consumes user.deleted events and removes that user's analyses."""
import json
import logging
import threading

import pika
from pika.adapters.blocking_connection import BlockingChannel
from sqlalchemy.orm import Session, sessionmaker

from app.config import Settings
from app.repositories.analysis_repository import AnalysisRepository

logger = logging.getLogger(__name__)

EXCHANGE = "mandarin.events"
DEAD_LETTER_EXCHANGE = "mandarin.events.dlx"
USER_DELETED_KEY = "user.deleted"
USER_DELETED_QUEUE = "text-analysis-service.user-deleted"
USER_DELETED_DLQ = USER_DELETED_QUEUE + ".dlq"

RECONNECT_DELAY_SECONDS = 5.0
PREFETCH_COUNT = 10


def handle_user_deleted(session_factory: sessionmaker[Session], body: bytes) -> int:
    """Deletes every analysis of the user in the payload. Idempotent: a repeat deletes nothing."""
    payload = json.loads(body)
    user_id = int(payload["userId"])

    with session_factory() as session:
        deleted = AnalysisRepository(session).delete_all_for_student(user_id)
        session.commit()

    logger.info("Deleted %d analyses of user %d", deleted, user_id)
    return deleted


class UserEventsConsumer:
    """Runs a blocking pika consumer on its own thread and reconnects when the broker goes away."""

    def __init__(self, settings: Settings, session_factory: sessionmaker[Session]):
        self._parameters = pika.ConnectionParameters(
            host=settings.rabbitmq_host,
            port=settings.rabbitmq_port,
            credentials=pika.PlainCredentials(settings.rabbitmq_user, settings.rabbitmq_password),
            heartbeat=30,
        )
        self._session_factory = session_factory
        self._stop = threading.Event()
        self._thread = threading.Thread(target=self._run, name="user-events-consumer", daemon=True)

    def start(self) -> None:
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        self._thread.join(timeout=10)

    def _run(self) -> None:
        while not self._stop.is_set():
            try:
                self._consume()
            except Exception:
                logger.exception("User events consumer failed; reconnecting in %.0fs", RECONNECT_DELAY_SECONDS)
            self._stop.wait(RECONNECT_DELAY_SECONDS)

    def _consume(self) -> None:
        connection = pika.BlockingConnection(self._parameters)
        try:
            channel = connection.channel()
            self._declare_topology(channel)
            channel.basic_qos(prefetch_count=PREFETCH_COUNT)
            logger.info("Listening on queue %s", USER_DELETED_QUEUE)

            # inactivity_timeout makes the generator yield (None, None, None) so we can notice stop().
            for method, _properties, body in channel.consume(USER_DELETED_QUEUE, inactivity_timeout=1.0):
                if self._stop.is_set():
                    break
                if method is None:
                    continue
                self._handle(channel, method.delivery_tag, body)
        finally:
            if connection.is_open:
                connection.close()

    def _handle(self, channel: BlockingChannel, delivery_tag: int, body: bytes) -> None:
        try:
            handle_user_deleted(self._session_factory, body)
        except Exception:
            logger.exception("Rejecting user.deleted message; it goes to the dead-letter queue")
            channel.basic_nack(delivery_tag=delivery_tag, requeue=False)
        else:
            channel.basic_ack(delivery_tag=delivery_tag)

    @staticmethod
    def _declare_topology(channel: BlockingChannel) -> None:
        # Same arguments as the Java services, otherwise RabbitMQ refuses the redeclaration.
        channel.exchange_declare(exchange=EXCHANGE, exchange_type="topic", durable=True)
        channel.exchange_declare(exchange=DEAD_LETTER_EXCHANGE, exchange_type="direct", durable=True)

        channel.queue_declare(queue=USER_DELETED_DLQ, durable=True)
        channel.queue_bind(queue=USER_DELETED_DLQ, exchange=DEAD_LETTER_EXCHANGE, routing_key=USER_DELETED_DLQ)

        channel.queue_declare(
            queue=USER_DELETED_QUEUE,
            durable=True,
            arguments={
                "x-dead-letter-exchange": DEAD_LETTER_EXCHANGE,
                "x-dead-letter-routing-key": USER_DELETED_DLQ,
            },
        )
        channel.queue_bind(queue=USER_DELETED_QUEUE, exchange=EXCHANGE, routing_key=USER_DELETED_KEY)