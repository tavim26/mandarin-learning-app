package com.chineselearning.apigateway.filter;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MutableHttpServletRequestTest
{
    @Test
    void clientIdentityHeadersAreHiddenWhateverTheirSpelling()
    {
        MockHttpServletRequest original = new MockHttpServletRequest();
        original.addHeader("x-USER-id", "999");
        original.addHeader("X-User-Role", "ADMIN");
        original.addHeader("Accept", "application/json");

        MutableHttpServletRequest request = new MutableHttpServletRequest(original);

        assertNull(request.getHeader("X-User-Id"));
        assertNull(request.getHeader("x-user-role"));
        assertFalse(request.getHeaders("X-User-Id").hasMoreElements());
        assertEquals("application/json", request.getHeader("Accept"));
        assertEquals(List.of("Accept"), Collections.list(request.getHeaderNames()));
    }

    @Test
    void valuesSetByTheGatewayReplaceTheClientOnes()
    {
        MockHttpServletRequest original = new MockHttpServletRequest();
        original.addHeader("X-User-Id", "999");

        MutableHttpServletRequest request = new MutableHttpServletRequest(original);
        request.putHeader("X-User-Id", "5");

        assertEquals("5", request.getHeader("x-user-id"));
        assertEquals(List.of("5"), Collections.list(request.getHeaders("X-USER-ID")));
        assertTrue(Collections.list(request.getHeaderNames()).contains("X-User-Id"));
    }
}