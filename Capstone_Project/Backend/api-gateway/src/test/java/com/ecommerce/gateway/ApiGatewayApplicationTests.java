package com.ecommerce.gateway;

import com.ecommerce.gateway.filter.JwtValidationFilter;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest
class ApiGatewayApplicationTests {

    @Autowired
    private JwtValidationFilter filter;

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Test
    void rejectsProtectedRouteWithoutToken() {
        var exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/orders?userId=1").build());
        GatewayFilterChain chain = mock(GatewayFilterChain.class);

        filter.filter(exchange, chain).block();

        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
        verify(chain, never()).filter(any());
    }

    @Test
    void allowsPublicProductListingWithoutToken() {
        var exchange = MockServerWebExchange.from(MockServerHttpRequest.get("/api/products").build());
        GatewayFilterChain chain = mock(GatewayFilterChain.class);
        when(chain.filter(any())).thenReturn(Mono.empty());

        filter.filter(exchange, chain).block();

        verify(chain, times(1)).filter(exchange);
    }

    @Test
    void forwardsValidJwtWithUserHeaders() {
        String token = Jwts.builder()
                .setSubject("alice@example.com")
                .claim("role", "ADMIN")
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 60000))
                .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)), SignatureAlgorithm.HS256)
                .compact();

        var exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/orders")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .build());
        GatewayFilterChain chain = mock(GatewayFilterChain.class);
        when(chain.filter(any())).thenAnswer(invocation -> Mono.empty());

        filter.filter(exchange, chain).block();

        verify(chain).filter(argThat(ex ->
                "alice@example.com".equals(ex.getRequest().getHeaders().getFirst("X-User-Email"))
                        && "ADMIN".equals(ex.getRequest().getHeaders().getFirst("X-User-Role"))));
    }
}
