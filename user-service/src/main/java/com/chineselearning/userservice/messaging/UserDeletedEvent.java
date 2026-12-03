package com.chineselearning.userservice.messaging;

import java.util.Objects;

/**
 * Published after a user account has been deleted. Consumers remove everything they own for that user.
 */
public record UserDeletedEvent(Long userId)
{
    public UserDeletedEvent
    {
        Objects.requireNonNull(userId, "userId");
    }
}