package com.chineselearning.chatbotservice.repository;

import com.chineselearning.chatbotservice.entity.ChatSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ChatSessionRepository extends JpaRepository<ChatSession, Long> {

    Optional<ChatSession> findByIdAndStudentId(Long id, Long studentId);

    List<ChatSession> findByStudentIdOrderByStartedAtDescIdDesc(Long studentId);

    Page<ChatSession> findByStudentIdOrderByStartedAtDescIdDesc(Long studentId, Pageable pageable);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from ChatSession s where s.studentId = :studentId")
    int deleteAllByStudentId(@Param("studentId") Long studentId);
}