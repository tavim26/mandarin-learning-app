package com.chineselearning.flashcardservice.service;

import com.chineselearning.flashcardservice.repository.FlashcardProgressRepository;
import com.chineselearning.flashcardservice.repository.FlashcardRepository;
import com.chineselearning.flashcardservice.repository.FlashcardReviewRepository;
import com.chineselearning.flashcardservice.repository.FlashcardSetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class StudentDataCleanupService
{
    private static final Logger log = LoggerFactory.getLogger(StudentDataCleanupService.class);

    private final FlashcardReviewRepository reviewRepository;
    private final FlashcardProgressRepository progressRepository;
    private final FlashcardRepository flashcardRepository;
    private final FlashcardSetRepository setRepository;

    public StudentDataCleanupService(FlashcardReviewRepository reviewRepository,
                                     FlashcardProgressRepository progressRepository,
                                     FlashcardRepository flashcardRepository,
                                     FlashcardSetRepository setRepository)
    {
        this.reviewRepository = reviewRepository;
        this.progressRepository = progressRepository;
        this.flashcardRepository = flashcardRepository;
        this.setRepository = setRepository;
    }

    public void deleteAllDataOf(Long userId)
    {
        int reviews = reviewRepository.deleteAllByStudentId(userId);
        int progress = progressRepository.deleteAllByStudentId(userId);
        int flashcards = flashcardRepository.deleteAllByOwnerId(userId);
        int sets = setRepository.deleteAllByStudentId(userId);
        log.info("Deleted flashcard data of user {}: {} reviews, {} progress rows, {} flashcards, {} sets",
                userId, reviews, progress, flashcards, sets);
    }
}