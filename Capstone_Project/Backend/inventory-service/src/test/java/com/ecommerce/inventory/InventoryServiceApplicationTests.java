package com.ecommerce.inventory;

import com.ecommerce.inventory.service.InventoryEventListener;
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

import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class InventoryServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private InventoryEventListener listener;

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
    void reserveReleaseAuditHistoryAndPreventsOverselling() throws Exception {
        String adminJwt = tokenFor("ADMIN", "1");
        String userJwt = tokenFor("CUSTOMER", "2");

        // Reserve 3 units from product 1 (initial 18 -> 15)
        mockMvc.perform(post("/api/inventory/reserve")
                        .header("Authorization", "Bearer " + userJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":1,\"quantity\":3}]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reserved").value(true));

        // Attempt to oversell 500 units -> 409 Conflict
        mockMvc.perform(post("/api/inventory/reserve")
                        .header("Authorization", "Bearer " + userJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":1,\"quantity\":500}]}"))
                .andExpect(status().isConflict());

        // Release 3 units back
        mockMvc.perform(post("/api/inventory/release")
                        .header("Authorization", "Bearer " + userJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":1,\"quantity\":3}]}"))
                .andExpect(status().isOk());

        // Kafka order.placed deduction
        listener.onOrderEvent("""
                {"type":"order.placed","orderId":1,"items":[{"productId":1,"quantity":2}]}
                """);

        mockMvc.perform(get("/api/inventory/1").header("Authorization", "Bearer " + userJwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(16));

        mockMvc.perform(get("/api/inventory/1/history").header("Authorization", "Bearer " + adminJwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));
    }
}
