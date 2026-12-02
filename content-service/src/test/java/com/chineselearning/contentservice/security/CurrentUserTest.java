package com.chineselearning.contentservice.security;

import com.chineselearning.contentservice.exception.UnauthorizedException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CurrentUserTest
{
    @Test
    void buildsTheUserFromGatewayHeaders()
    {
        CurrentUser user = CurrentUser.fromHeaders("5", "STUDENT");

        assertEquals(5L, user.id());
        assertTrue(user.isStudent());
        assertFalse(user.isTeacher());
        assertFalse(user.isAdmin());
    }

    @Test
    void rejectsMissingOrMalformedIdentity()
    {
        assertThrows(UnauthorizedException.class, () -> CurrentUser.fromHeaders(null, "STUDENT"));
        assertThrows(UnauthorizedException.class, () -> CurrentUser.fromHeaders("5", null));
        assertThrows(UnauthorizedException.class, () -> CurrentUser.fromHeaders("abc", "STUDENT"));
        assertThrows(UnauthorizedException.class, () -> CurrentUser.fromHeaders("5", "HACKER"));
        assertThrows(UnauthorizedException.class, () -> CurrentUser.fromHeaders("5", "student"));
    }

    @Test
    void onlyTeachersAndAdminsCanEditContent()
    {
        assertTrue(CurrentUser.fromHeaders("1", "ADMIN").canEditContent());
        assertTrue(CurrentUser.fromHeaders("7", "TEACHER").canEditContent());
        assertFalse(CurrentUser.fromHeaders("9", "STUDENT").canEditContent());
    }
}