package com.chineselearning.apigateway.filter;

import com.chineselearning.apigateway.security.TokenStatus;
import com.chineselearning.apigateway.security.TokenStatusClient;
import com.chineselearning.apigateway.security.UserServiceUnavailableException;
import com.chineselearning.apigateway.util.JwtUtil;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class JwtAuthenticationFilterTest
{
    private static final String SECRET = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=";

    private final SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(SECRET));
    private final SecretKey foreignKey = Keys.hmacShaKeyFor("fedcba9876543210fedcba9876543210".getBytes(StandardCharsets.UTF_8));

    private final TokenStatusClient tokenStatusClient = mock(TokenStatusClient.class);
    private final JwtAuthenticationFilter filter = new JwtAuthenticationFilter(new JwtUtil(SECRET), tokenStatusClient);

    private final MockHttpServletResponse response = new MockHttpServletResponse();
    private final MockFilterChain chain = new MockFilterChain();


    // ---------- helpers ----------

    private static String token(SecretKey signingKey, long userId, String role, int version, Instant expiresAt)
    {
        return Jwts.builder()
                .subject("user" + userId + "@test.com")
                .claim("userId", userId)
                .claim("role", role)
                .claim("ver", version)
                .issuedAt(Date.from(expiresAt.minusSeconds(7200)))
                .expiration(Date.from(expiresAt))
                .signWith(signingKey, Jwts.SIG.HS256)
                .compact();
    }

    private String validToken(long userId, String role, int version)
    {
        return token(key, userId, role, version, Instant.now().plusSeconds(3600));
    }

    private static MockHttpServletRequest request(String method, String uri, String bearerToken)
    {
        MockHttpServletRequest request = new MockHttpServletRequest(method, uri);
        if (bearerToken != null)
        {
            request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + bearerToken);
        }
        return request;
    }

    private void activeUser(long userId, int version)
    {
        when(tokenStatusClient.getStatus(userId)).thenReturn(Optional.of(new TokenStatus(true, version)));
    }


    // ---------- authentication ----------

    @Test
    void forwardsIdentityOfAValidToken() throws Exception
    {
        activeUser(5L, 3);

        filter.doFilter(request("GET", "/api/users/me", validToken(5L, "STUDENT", 3)), response, chain);

        HttpServletRequest forwarded = (HttpServletRequest) chain.getRequest();
        assertNotNull(forwarded);
        assertEquals("5", forwarded.getHeader("X-User-Id"));
        assertEquals("STUDENT", forwarded.getHeader("X-User-Role"));
        assertEquals("user5@test.com", forwarded.getHeader("X-User-Email"));
    }

    @Test
    void identityHeadersSentByTheClientNeverReachTheServices() throws Exception
    {
        activeUser(5L, 3);
        MockHttpServletRequest request = request("GET", "/api/users/me", validToken(5L, "STUDENT", 3));
        request.addHeader("x-user-id", "999");
        request.addHeader("X-USER-ROLE", "ADMIN");

        filter.doFilter(request, response, chain);

        HttpServletRequest forwarded = (HttpServletRequest) chain.getRequest();
        assertEquals("5", forwarded.getHeader("X-User-Id"));
        assertEquals("STUDENT", forwarded.getHeader("x-user-role"));
    }

    @Test
    void identityHeadersAreHiddenOnPublicEndpointsToo() throws Exception
    {
        MockHttpServletRequest request = request("POST", "/api/auth/login", null);
        request.addHeader("X-User-Role", "ADMIN");
        request.addHeader("X-User-Id", "1");

        filter.doFilter(request, response, chain);

        HttpServletRequest forwarded = (HttpServletRequest) chain.getRequest();
        assertNotNull(forwarded);
        assertNull(forwarded.getHeader("X-User-Role"));
        assertNull(forwarded.getHeader("X-User-Id"));
        verifyNoInteractions(tokenStatusClient);
    }

    @Test
    void uploadedFilesCanBeReadWithoutAToken() throws Exception
    {
        filter.doFilter(request("GET", "/api/content/files/a.png", null), response, chain);

        assertNotNull(chain.getRequest());
    }

    @Test
    void uploadedFilesCannotBeWrittenWithoutAToken() throws Exception
    {
        filter.doFilter(request("POST", "/api/content/files/a.png", null), response, chain);

        assertEquals(401, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void missingTokenIsUnauthorized() throws Exception
    {
        filter.doFilter(request("GET", "/api/users/me", null), response, chain);

        assertEquals(401, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void tokenSignedWithAnotherKeyIsUnauthorized() throws Exception
    {
        String forged = token(foreignKey, 1L, "ADMIN", 0, Instant.now().plusSeconds(3600));

        filter.doFilter(request("GET", "/api/users", forged), response, chain);

        assertEquals(401, response.getStatus());
        assertNull(chain.getRequest());
        verifyNoInteractions(tokenStatusClient);
    }

    @Test
    void expiredTokenIsUnauthorized() throws Exception
    {
        String expired = token(key, 5L, "STUDENT", 3, Instant.now().minusSeconds(60));

        filter.doFilter(request("GET", "/api/users/me", expired), response, chain);

        assertEquals(401, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void tokenWithAnOldVersionIsRevoked() throws Exception
    {
        activeUser(5L, 4);

        filter.doFilter(request("GET", "/api/users/me", validToken(5L, "STUDENT", 3)), response, chain);

        assertEquals(401, response.getStatus());
        assertTrue(response.getContentAsString().contains("revoked"));
        assertNull(chain.getRequest());
    }

    @Test
    void bannedUserIsUnauthorized() throws Exception
    {
        when(tokenStatusClient.getStatus(5L)).thenReturn(Optional.of(new TokenStatus(false, 3)));

        filter.doFilter(request("GET", "/api/users/me", validToken(5L, "STUDENT", 3)), response, chain);

        assertEquals(401, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void deletedUserIsUnauthorized() throws Exception
    {
        when(tokenStatusClient.getStatus(5L)).thenReturn(Optional.empty());

        filter.doFilter(request("GET", "/api/users/me", validToken(5L, "STUDENT", 3)), response, chain);

        assertEquals(401, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void userServiceOutageIsServiceUnavailableNotUnauthorized() throws Exception
    {
        when(tokenStatusClient.getStatus(5L)).thenThrow(new UserServiceUnavailableException(new RuntimeException("down")));

        filter.doFilter(request("GET", "/api/users/me", validToken(5L, "STUDENT", 3)), response, chain);

        assertEquals(503, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void encodedCharactersInThePathAreRejected() throws Exception
    {
        filter.doFilter(request("GET", "/api/users/%2e%2e/1", validToken(5L, "STUDENT", 3)), response, chain);

        assertEquals(400, response.getStatus());
        assertNull(chain.getRequest());
    }


    // ---------- authorization is NOT the gateway's job ----------

    @Test
    void roleChecksAreLeftToTheServices() throws Exception
    {
        activeUser(5L, 3);

        // A student calling an admin-only route is authenticated here; user-service answers 403.
        filter.doFilter(request("DELETE", "/api/users/1", validToken(5L, "STUDENT", 3)), response, chain);

        assertNotNull(chain.getRequest());
        assertEquals(200, response.getStatus());
    }
}