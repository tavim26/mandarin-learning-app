package com.chineselearning.flashcardservice.security;

import com.chineselearning.flashcardservice.exception.ForbiddenOperationException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.servlet.HandlerInterceptor;

public class StudentOnlyInterceptor implements HandlerInterceptor
{
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
    {
        CurrentUser user = CurrentUser.fromHeaders(
                request.getHeader(CurrentUser.USER_ID_HEADER),
                request.getHeader(CurrentUser.ROLE_HEADER));

        if (!user.isStudent())
        {
            throw new ForbiddenOperationException("This module is available to students only");
        }
        return true;
    }
}