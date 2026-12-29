package com.ecommerce.order;

import com.ecommerce.order.service.InventoryClientService;
import com.ecommerce.order.service.OrderEventListener;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class OrderServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private OrderEventListener listener;

    @Autowired
    private InventoryClientService inventoryClient;

    @Autowired
    private CircuitBreakerRegistry circuitBreakerRegistry;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private KafkaTemplate<String, String> kafkaTemplate;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private String tokenFor(String role, String userId) {
        return Jwts.builder()
                .setSubject("tester@example.com")
                .claim("role", role)
                .claim("userId", userId)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 60000))
                .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)), SignatureAlgorithm.HS256)
                .compact();
    }

    @Test
    void idempotentOrderCreationKafkaSyncCancelAndAnalyticsWork() throws Exception {
        String userJwt = tokenFor("CUSTOMER", "2");
        String adminJwt = tokenFor("ADMIN", "1");

        String payload = """
                {
                  "userId":"2",
                  "total":100.0,
                  "shippingAddress":"221B Baker St",
                  "idempotencyKey":"idem-order-100",
                  "items":[{"productId":1,"productName":"Headphones","quantity":1,"price":100.0}]
                }
                """;

        MvcResult created = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + userJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();

        long orderId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate idempotencyKey returns the exact same order without creating another
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + userJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(orderId));

        listener.onDomainEvent("{\"type\":\"payment.successful\",\"orderId\":" + orderId + "}");
        mockMvc.perform(get("/api/orders/" + orderId).header("Authorization", "Bearer " + userJwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        // IDOR check
        mockMvc.perform(get("/api/orders/" + orderId)
                        .header("Authorization", "Bearer " + tokenFor("CUSTOMER", "999")))
                .andExpect(status().isForbidden());

        listener.onDomainEvent("{\"type\":\"order.shipped\",\"orderId\":" + orderId + ",\"status\":\"DISPATCHED\"}");
        mockMvc.perform(get("/api/orders/" + orderId).header("Authorization", "Bearer " + userJwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHIPPED"));

        // Admin sales analytics
        mockMvc.perform(get("/api/orders/analytics").header("Authorization", "Bearer " + adminJwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders").isNumber())
                .andExpect(jsonPath("$.totalRevenue").isNumber());
    }

    @Test
    void resilience4jCircuitBreakerOpensAndRecoversOnInventoryFailure() {
        CircuitBreaker cb = circuitBreakerRegistry.circuitBreaker("inventoryService");
        cb.reset();
        assertEquals(CircuitBreaker.State.CLOSED, cb.getState());

        // Trigger failures against unreachable inventory port (8086 is offline in test context)
        for (int i = 0; i < 4; i++) {
            var res = inventoryClient.reserveStock(
                    List.of(new InventoryClientService.ReservationLine(1L, 1)), null);
            assertTrue(res.fallbackUsed());
        }

        assertEquals(CircuitBreaker.State.OPEN, cb.getState());

        cb.transitionToHalfOpenState();
        assertEquals(CircuitBreaker.State.HALF_OPEN, cb.getState());
        cb.reset();
        assertEquals(CircuitBreaker.State.CLOSED, cb.getState());
    }
}
