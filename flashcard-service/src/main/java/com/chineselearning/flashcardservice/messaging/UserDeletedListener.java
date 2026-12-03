package com.chineselearning.flashcardservice.messaging;

import com.chineselearning.flashcardservice.service.StudentDataCleanupService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class UserDeletedListener
{
    private static final Logger log = LoggerFactory.getLogger(UserDeletedListener.class);

    private final StudentDataCleanupService cleanupService;

    public UserDeletedListener(StudentDataCleanupService cleanupService)
    {
        this.cleanupService = cleanupService;
    }

    @RabbitListener(queues = MessagingConfig.USER_DELETED_QUEUE)
    public void onUserDeleted(UserDeletedEvent event)
    {
        log.info("Received user.deleted for user {}", event.userId());
        cleanupService.deleteAllDataOf(event.userId());
    }
}