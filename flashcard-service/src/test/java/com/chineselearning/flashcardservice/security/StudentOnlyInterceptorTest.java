package com.chineselearning.flashcardservice.security;

import com.chineselearning.flashcardservice.exception.ForbiddenOperationException;
import com.chineselearning.flashcardservice.exception.UnauthorizedException;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class StudentOnlyInterceptorTest
{
    private final StudentOnlyInterceptor interceptor = new StudentOnlyInterceptor();

    private boolean call(String userId, String role) throws Exception
    {
        MockHttpServletRequest request = new MockHttpServletRequest();
        if (userId != null)
        {
            request.addHeader("X-User-Id", userId);
        }
        if (role != null)
        {
            request.addHeader("X-User-Role", role);
        }
        return interceptor.preHandle(request, new MockHttpServletResponse(), new Object());
    }

    @Test
    void studentsPass() throws Exception
    {
        assertTrue(call("5", "STUDENT"));
    }

    @Test
    void teachersAndAdminsAreForbidden()
    {
        assertThrows(ForbiddenOperationException.class, () -> call("7", "TEACHER"));
        assertThrows(ForbiddenOperationException.class, () -> call("1", "ADMIN"));
    }

    @Test
    void missingOrInvalidIdentityIsUnauthorized()
    {
        assertThrows(UnauthorizedException.class, () -> call(null, null));
        assertThrows(UnauthorizedException.class, () -> call("5", null));
        assertThrows(UnauthorizedException.class, () -> call("abc", "STUDENT"));
        assertThrows(UnauthorizedException.class, () -> call("5", "HACKER"));
    }
}