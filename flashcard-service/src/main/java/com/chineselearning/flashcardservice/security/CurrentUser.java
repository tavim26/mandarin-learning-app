package com.chineselearning.flashcardservice.security;

import com.chineselearning.flashcardservice.exception.UnauthorizedException;

public record CurrentUser(Long id, Role role)
{
    public enum Role
    {
        STUDENT, TEACHER, ADMIN
    }

    public static final String USER_ID_HEADER = "X-User-Id";
    public static final String ROLE_HEADER = "X-User-Role";

    public static CurrentUser fromHeaders(String userId, String role)
    {
        if (userId == null || role == null)
        {
            throw new UnauthorizedException("Missing identity headers");
        }
        try
        {
            return new CurrentUser(Long.valueOf(userId), Role.valueOf(role));
        }
        catch (IllegalArgumentException e) // also covers NumberFormatException
        {
            throw new UnauthorizedException("Invalid identity headers");
        }
    }

    public boolean isStudent()
    {
        return role == Role.STUDENT;
    }

    public boolean isTeacher()
    {
        return role == Role.TEACHER;
    }

    public boolean isAdmin()
    {
        return role == Role.ADMIN;
    }
}