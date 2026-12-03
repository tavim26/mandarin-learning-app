package com.chineselearning.progressservice.dto;

import com.chineselearning.progressservice.entity.StudentReplica;

public record StudentReplicaDto(Long studentId, String nickname, Integer xpTotal, Integer level) {

    public static StudentReplicaDto from(StudentReplica r) {
        return new StudentReplicaDto(r.getStudentId(), r.getNickname(), r.getXpTotal(), r.getLevel());
    }
}