package com.chineselearning.chatbotservice.service;

import com.chineselearning.chatbotservice.repository.ChatMessageRepository;
import com.chineselearning.chatbotservice.repository.ChatSessionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class StudentDataCleanupService
{
    private static final Logger log = LoggerFactory.getLogger(StudentDataCleanupService.class);

    private final ChatMessageRepository messageRepository;
    private final ChatSessionRepository sessionRepository;

    public StudentDataCleanupService(ChatMessageRepository messageRepository,
                                     ChatSessionRepository sessionRepository)
    {
        this.messageRepository = messageRepository;
        this.sessionRepository = sessionRepository;
    }

    public void deleteAllDataOf(Long userId)
    {
        int messages = messageRepository.deleteAllByStudentId(userId);
        int sessions = sessionRepository.deleteAllByStudentId(userId);
        log.info("Deleted chat data of user {}: {} messages, {} sessions", userId, messages, sessions);
    }
}