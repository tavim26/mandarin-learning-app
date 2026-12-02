package com.chineselearning.contentservice.service;

import com.chineselearning.contentservice.dto.TeacherStatsDto;
import com.chineselearning.contentservice.dto.UnitStatsDto;
import com.chineselearning.contentservice.entity.CourseUnitEntity;
import com.chineselearning.contentservice.repository.CourseUnitRepository;
import com.chineselearning.contentservice.repository.ExerciseRepository;
import com.chineselearning.contentservice.repository.LessonRepository;
import com.chineselearning.contentservice.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class TeacherStatsService
{
    private final CourseUnitRepository unitRepository;
    private final LessonRepository lessonRepository;
    private final ExerciseRepository exerciseRepository;
    private final ContentAccessPolicy accessPolicy;

    public TeacherStatsService(CourseUnitRepository unitRepository, LessonRepository lessonRepository,
                               ExerciseRepository exerciseRepository, ContentAccessPolicy accessPolicy)
    {
        this.unitRepository = unitRepository;
        this.lessonRepository = lessonRepository;
        this.exerciseRepository = exerciseRepository;
        this.accessPolicy = accessPolicy;
    }


    @Transactional(readOnly = true)
    public TeacherStatsDto getStats(CurrentUser user)
    {
        accessPolicy.requireEditor(user);
        Long teacherId = user.id();

        List<CourseUnitEntity> units = unitRepository.findByCreatedByTeacherIdOrderByOrderIndexAsc(teacherId);
        if (units.isEmpty())
        {
            return new TeacherStatsDto(0, 0, 0, 0, Map.of(), List.of());
        }

        Map<Long, LessonRepository.UnitTotals> totalsByUnit = new HashMap<>();
        lessonRepository.totalsByTeacher(teacherId).forEach(row -> totalsByUnit.put(row.getUnitId(), row));

        Map<Long, Map<String, Long>> typesByUnit = new HashMap<>();
        exerciseRepository.countByTypeForTeacher(teacherId).forEach(row ->
                typesByUnit.computeIfAbsent(row.getUnitId(), unitId -> new LinkedHashMap<>())
                        .put(row.getExerciseType(), row.getTotal()));

        List<UnitStatsDto> unitStats = units.stream()
                .map(unit -> toUnitStats(unit, totalsByUnit.get(unit.getId()),
                        typesByUnit.getOrDefault(unit.getId(), Map.of())))
                .toList();

        Map<String, Long> exerciseTypes = new LinkedHashMap<>();
        unitStats.forEach(stats -> stats.exerciseTypes()
                .forEach((type, count) -> exerciseTypes.merge(type, count, Long::sum)));

        return new TeacherStatsDto(
                unitStats.size(),
                unitStats.stream().mapToLong(UnitStatsDto::lessonCount).sum(),
                unitStats.stream().mapToLong(UnitStatsDto::exerciseCount).sum(),
                unitStats.stream().mapToLong(UnitStatsDto::totalXp).sum(),
                exerciseTypes,
                unitStats);
    }

    private static UnitStatsDto toUnitStats(CourseUnitEntity unit, LessonRepository.UnitTotals totals,
                                            Map<String, Long> exerciseTypes)
    {
        long exerciseCount = exerciseTypes.values().stream().mapToLong(Long::longValue).sum();

        // A unit without lessons has no row in the aggregate query.
        long lessonCount = totals == null ? 0 : totals.getLessonCount();
        long totalXp = totals == null ? 0 : totals.getTotalXp();

        return new UnitStatsDto(unit.getId(), unit.getTitle(), unit.getHskLevel(), unit.getOrderIndex(),
                lessonCount, exerciseCount, totalXp, exerciseTypes);
    }
}