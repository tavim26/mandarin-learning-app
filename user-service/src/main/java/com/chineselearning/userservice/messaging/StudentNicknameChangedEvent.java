package com.chineselearning.userservice.messaging;

import java.util.Objects;

public record StudentNicknameChangedEvent(Long userId, String nickname)
{
    public StudentNicknameChangedEvent
    {
        Objects.requireNonNull(userId, "userId");
        Objects.requireNonNull(nickname, "nickname");
    }
}