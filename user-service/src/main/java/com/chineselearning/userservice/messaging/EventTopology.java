package com.chineselearning.userservice.messaging;

public final class EventTopology
{
    public static final String EXCHANGE = "mandarin.events";

    public static final String USER_DELETED_KEY = "user.deleted";
    public static final String STUDENT_NICKNAME_CHANGED_KEY = "student.nickname-changed";

    private EventTopology()
    {
    }
}