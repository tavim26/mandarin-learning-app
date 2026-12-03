package com.chineselearning.flashcardservice.repository;

import com.chineselearning.flashcardservice.entity.FlashcardSet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FlashcardSetRepository extends JpaRepository<FlashcardSet, Long> {

    List<FlashcardSet> findByStudentIdOrderByIdDesc(Long studentId);

    long countByStudentId(Long studentId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from FlashcardSet s where s.studentId = :studentId")
    int deleteAllByStudentId(@Param("studentId") Long studentId);
}