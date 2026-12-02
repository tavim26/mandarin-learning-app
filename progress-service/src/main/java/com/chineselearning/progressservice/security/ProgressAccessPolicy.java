package com.chineselearning.progressservice.security;

import com.chineselearning.progressservice.exception.ForbiddenOperationException;
import org.springframework.stereotype.Component;

/** Single place for authorization rules; default-deny. */
@Component
public class ProgressAccessPolicy
{
    /** A student's progress is private: only the student and admins may read it. */
    public void assertCanViewStudent(CurrentUser user, Long studentId)
    {
        boolean ownData = user.isStudent() && user.id().equals(studentId);
        if (!ownData && !user.isAdmin())
        {
            throw new ForbiddenOperationException("Access forbidden");
        }
    }

    public void assertCanSubmitAttempts(CurrentUser user)
    {
        if (!user.isStudent())
        {
            throw new ForbiddenOperationException("Only students can submit exercise attempts");
        }
    }

    public void assertAdmin(CurrentUser user)
    {
        if (!user.isAdmin())
        {
            throw new ForbiddenOperationException("Access forbidden");
        }
    }
}