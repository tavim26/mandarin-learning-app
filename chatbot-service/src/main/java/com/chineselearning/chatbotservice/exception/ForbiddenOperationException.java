package com.chineselearning.chatbotservice.exception;

public class ForbiddenOperationException extends RuntimeException
{
    public ForbiddenOperationException(String message)
    {
        super(message);
    }
}