package com.chineselearning.contentservice.dto;

import java.util.List;
import java.util.Map;

public record TeacherStatsDto(long totalUnits, long totalLessons, long totalExercises, long totalXp,
                              Map<String, Long> exerciseTypes, List<UnitStatsDto> units) {}