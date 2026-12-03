package com.chineselearning.progressservice.messaging;

import com.chineselearning.progressservice.service.StudentDataSyncService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;


@Component
public class StudentEventsListener
{
    private static final Logger log = LoggerFactory.getLogger(StudentEventsListener.class);

    private final StudentDataSyncService syncService;

    public StudentEventsListener(StudentDataSyncService syncService)
    {
        this.syncService = syncService;
    }

    @RabbitListener(queues = MessagingConfig.USER_DELETED_QUEUE)
    public void onUserDeleted(UserDeletedEvent event)
    {
        log.info("Received user.deleted for user {}", event.userId());
        syncService.deleteAllDataOf(event.userId());
    }

    @RabbitListener(queues = MessagingConfig.NICKNAME_CHANGED_QUEUE)
    public void onNicknameChanged(StudentNicknameChangedEvent event)
    {
        log.info("Received student.nickname-changed for user {}", event.userId());
        syncService.updateNickname(event.userId(), event.nickname());
    }
}