package com.chineselearning.contentservice.dto;

import java.util.Map;

public record UnitStatsDto(Long unitId, String title, Integer hskLevel, Integer orderIndex,
                           long lessonCount, long exerciseCount, long totalXp,
                           Map<String, Long> exerciseTypes) {}