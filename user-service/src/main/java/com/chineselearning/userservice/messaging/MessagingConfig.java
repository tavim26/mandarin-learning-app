package com.chineselearning.userservice.messaging;

import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MessagingConfig
{
    @Bean
    TopicExchange eventsExchange()
    {
        return new TopicExchange(EventTopology.EXCHANGE, true, false);
    }

    @Bean
    JacksonJsonMessageConverter messageConverter()
    {
        return new JacksonJsonMessageConverter();
    }
}