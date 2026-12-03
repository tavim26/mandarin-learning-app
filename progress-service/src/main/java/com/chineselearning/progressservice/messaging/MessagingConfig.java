package com.chineselearning.progressservice.messaging;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Declarables;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MessagingConfig
{
    public static final String EXCHANGE = "mandarin.events";
    public static final String DEAD_LETTER_EXCHANGE = "mandarin.events.dlx";

    public static final String USER_DELETED_KEY = "user.deleted";
    public static final String NICKNAME_CHANGED_KEY = "student.nickname-changed";

    public static final String USER_DELETED_QUEUE = "progress-service.user-deleted";
    public static final String NICKNAME_CHANGED_QUEUE = "progress-service.student-nickname-changed";

    @Bean
    TopicExchange eventsExchange()
    {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    DirectExchange deadLetterExchange()
    {
        return new DirectExchange(DEAD_LETTER_EXCHANGE, true, false);
    }

    @Bean
    JacksonJsonMessageConverter messageConverter()
    {
        return new JacksonJsonMessageConverter();
    }

    @Bean
    Declarables userDeletedTopology(TopicExchange eventsExchange, DirectExchange deadLetterExchange)
    {
        return eventQueue(USER_DELETED_QUEUE, USER_DELETED_KEY, eventsExchange, deadLetterExchange);
    }

    @Bean
    Declarables nicknameChangedTopology(TopicExchange eventsExchange, DirectExchange deadLetterExchange)
    {
        return eventQueue(NICKNAME_CHANGED_QUEUE, NICKNAME_CHANGED_KEY, eventsExchange, deadLetterExchange);
    }

    private static Declarables eventQueue(String queueName, String routingKey,
                                          TopicExchange events, DirectExchange deadLetter)
    {
        String dlqName = queueName + ".dlq";

        Queue queue = QueueBuilder.durable(queueName)
                .deadLetterExchange(DEAD_LETTER_EXCHANGE)
                .deadLetterRoutingKey(dlqName)
                .build();
        Queue dlq = QueueBuilder.durable(dlqName).build();

        Binding binding = BindingBuilder.bind(queue).to(events).with(routingKey);
        Binding dlqBinding = BindingBuilder.bind(dlq).to(deadLetter).with(dlqName);

        return new Declarables(queue, dlq, binding, dlqBinding);
    }
}