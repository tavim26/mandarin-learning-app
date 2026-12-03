package com.chineselearning.flashcardservice.messaging;

import java.util.Objects;

public record UserDeletedEvent(Long userId)
{
    public UserDeletedEvent
    {
        Objects.requireNonNull(userId, "userId");
    }
}