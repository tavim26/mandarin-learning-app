package com.chineselearning.contentservice.controller;

import com.chineselearning.contentservice.security.CurrentUser;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.core.type.filter.AnnotationTypeFilter;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RestController;

import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;


class WriteEndpointsRequireIdentityTest
{
    private static final String CONTROLLERS_PACKAGE = "com.chineselearning.contentservice.controller";

    @Test
    void everyWriteEndpointReceivesTheCurrentUser() throws ClassNotFoundException
    {
        ClassPathScanningCandidateComponentProvider scanner = new ClassPathScanningCandidateComponentProvider(false);
        scanner.addIncludeFilter(new AnnotationTypeFilter(RestController.class));

        List<String> offenders = new ArrayList<>();
        for (BeanDefinition definition : scanner.findCandidateComponents(CONTROLLERS_PACKAGE))
        {
            Class<?> controller = Class.forName(definition.getBeanClassName());
            for (Method method : controller.getDeclaredMethods())
            {
                boolean writes = method.isAnnotationPresent(PostMapping.class)
                        || method.isAnnotationPresent(PutMapping.class)
                        || method.isAnnotationPresent(DeleteMapping.class)
                        || method.isAnnotationPresent(PatchMapping.class);
                boolean receivesUser = Arrays.asList(method.getParameterTypes()).contains(CurrentUser.class);

                if (writes && !receivesUser)
                {
                    offenders.add(controller.getSimpleName() + "." + method.getName());
                }
            }
        }

        assertTrue(offenders.isEmpty(), "Write endpoints without CurrentUser: " + offenders);
    }
}