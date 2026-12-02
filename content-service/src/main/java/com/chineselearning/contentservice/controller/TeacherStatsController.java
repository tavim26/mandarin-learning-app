package com.chineselearning.contentservice.controller;

import com.chineselearning.contentservice.dto.TeacherStatsDto;
import com.chineselearning.contentservice.security.CurrentUser;
import com.chineselearning.contentservice.service.TeacherStatsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/content/teacher")
@Tag(name = "Teacher Statistics")
public class TeacherStatsController
{
    private final TeacherStatsService statsService;

    public TeacherStatsController(TeacherStatsService statsService)
    {
        this.statsService = statsService;
    }

    @Operation(summary = "Statistics of the units created by the signed-in teacher")
    @GetMapping("/stats")
    public TeacherStatsDto getStats(@Parameter(hidden = true) CurrentUser user)
    {
        return statsService.getStats(user);
    }
}