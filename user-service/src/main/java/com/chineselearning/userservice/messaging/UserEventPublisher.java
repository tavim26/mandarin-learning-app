package com.chineselearning.userservice.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;


@Component
public class UserEventPublisher
{
    private static final Logger log = LoggerFactory.getLogger(UserEventPublisher.class);

    private final RabbitTemplate rabbitTemplate;

    public UserEventPublisher(RabbitTemplate rabbitTemplate)
    {
        this.rabbitTemplate = rabbitTemplate;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onUserDeleted(UserDeletedEvent event)
    {
        publish(EventTopology.USER_DELETED_KEY, event);
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onNicknameChanged(StudentNicknameChangedEvent event)
    {
        publish(EventTopology.STUDENT_NICKNAME_CHANGED_KEY, event);
    }

    private void publish(String routingKey, Object event)
    {
        try
        {
            rabbitTemplate.convertAndSend(EventTopology.EXCHANGE, routingKey, event);
        }
        catch (AmqpException ex)
        {
            log.error("Could not publish event {} ({}); downstream services will not be notified",
                    routingKey, event, ex);
        }
    }
}