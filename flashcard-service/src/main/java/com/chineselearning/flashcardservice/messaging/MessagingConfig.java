package com.chineselearning.flashcardservice.messaging;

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
    public static final String USER_DELETED_QUEUE = "flashcard-service.user-deleted";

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
        String dlqName = USER_DELETED_QUEUE + ".dlq";

        Queue queue = QueueBuilder.durable(USER_DELETED_QUEUE)
                .deadLetterExchange(DEAD_LETTER_EXCHANGE)
                .deadLetterRoutingKey(dlqName)
                .build();
        Queue dlq = QueueBuilder.durable(dlqName).build();

        Binding binding = BindingBuilder.bind(queue).to(eventsExchange).with(USER_DELETED_KEY);
        Binding dlqBinding = BindingBuilder.bind(dlq).to(deadLetterExchange).with(dlqName);

        return new Declarables(queue, dlq, binding, dlqBinding);
    }
}