package com.chineselearning.progressservice.security;

import com.chineselearning.progressservice.exception.ForbiddenOperationException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ProgressAccessPolicyTest
{
    private static final CurrentUser STUDENT = new CurrentUser(5L, CurrentUser.Role.STUDENT);
    private static final CurrentUser TEACHER = new CurrentUser(7L, CurrentUser.Role.TEACHER);
    private static final CurrentUser ADMIN = new CurrentUser(1L, CurrentUser.Role.ADMIN);

    private final ProgressAccessPolicy policy = new ProgressAccessPolicy();

    @Test
    void studentSeesOnlyOwnData()
    {
        assertDoesNotThrow(() -> policy.assertCanViewStudent(STUDENT, 5L));
        assertThrows(ForbiddenOperationException.class, () -> policy.assertCanViewStudent(STUDENT, 6L));
    }

    @Test
    void adminSeesAnyStudent()
    {
        assertDoesNotThrow(() -> policy.assertCanViewStudent(ADMIN, 5L));
    }

    @Test
    void teacherCannotSeeStudentProgress()
    {
        assertThrows(ForbiddenOperationException.class, () -> policy.assertCanViewStudent(TEACHER, 5L));
    }

    @Test
    void onlyStudentsSubmitAttempts()
    {
        assertDoesNotThrow(() -> policy.assertCanSubmitAttempts(STUDENT));
        assertThrows(ForbiddenOperationException.class, () -> policy.assertCanSubmitAttempts(TEACHER));
        assertThrows(ForbiddenOperationException.class, () -> policy.assertCanSubmitAttempts(ADMIN));
    }

    @Test
    void onlyAdminsPassAdminChecks()
    {
        assertDoesNotThrow(() -> policy.assertAdmin(ADMIN));
        assertThrows(ForbiddenOperationException.class, () -> policy.assertAdmin(STUDENT));
        assertThrows(ForbiddenOperationException.class, () -> policy.assertAdmin(TEACHER));
    }
}