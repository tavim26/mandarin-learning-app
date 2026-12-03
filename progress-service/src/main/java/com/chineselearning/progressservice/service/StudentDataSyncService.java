package com.chineselearning.progressservice.service;

import com.chineselearning.progressservice.repository.ExerciseAttemptRepository;
import com.chineselearning.progressservice.repository.StudentLessonProgressRepository;
import com.chineselearning.progressservice.repository.StudentReplicaRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class StudentDataSyncService
{
    private static final Logger log = LoggerFactory.getLogger(StudentDataSyncService.class);

    private final ExerciseAttemptRepository attemptRepository;
    private final StudentLessonProgressRepository progressRepository;
    private final StudentReplicaRepository replicaRepository;

    public StudentDataSyncService(ExerciseAttemptRepository attemptRepository,
                                  StudentLessonProgressRepository progressRepository,
                                  StudentReplicaRepository replicaRepository)
    {
        this.attemptRepository = attemptRepository;
        this.progressRepository = progressRepository;
        this.replicaRepository = replicaRepository;
    }

    public void deleteAllDataOf(Long userId)
    {
        int attempts = attemptRepository.deleteAllByStudentId(userId);
        int lessons = progressRepository.deleteAllByStudentId(userId);
        int replicas = replicaRepository.deleteByStudentId(userId);
        log.info("Deleted progress of user {}: {} attempts, {} lesson progress rows, {} replica rows",
                userId, attempts, lessons, replicas);
    }

    public void updateNickname(Long userId, String nickname)
    {
        replicaRepository.upsertNickname(userId, nickname);
    }
}