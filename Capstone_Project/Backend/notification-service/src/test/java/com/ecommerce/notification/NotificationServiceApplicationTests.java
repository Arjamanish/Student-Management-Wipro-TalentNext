package com.ecommerce.notification;

import com.ecommerce.notification.service.NotificationListener;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class NotificationServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private NotificationListener listener;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private String token(String userId) {
        return Jwts.builder()
                .setSubject("tester@example.com")
                .claim("role", "CUSTOMER")
                .claim("userId", userId)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 60000))
                .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)), SignatureAlgorithm.HS256)
                .compact();
    }

    @Test
    void persistsDeduplicatesAndMarksNotificationsRead() throws Exception {
        String event = "{\"type\":\"order.placed\",\"orderId\":7,\"userId\":\"2\",\"total\":120.0}";
        listener.onMessage(event, "order.placed");
        listener.onMessage(event, "order.placed"); // duplicate should be ignored
        listener.onMessage("{\"type\":\"order.shipped\",\"orderId\":7,\"userId\":\"3\",\"trackingNumber\":\"DEMO-123\",\"status\":\"DISPATCHED\"}", "order.shipped");

        MvcResult res = mockMvc.perform(get("/api/notifications/recent").param("userId", "2")
                        .header("Authorization", "Bearer " + token("2")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].type").value("order.placed"))
                .andReturn();

        long notifId = objectMapper.readTree(res.getResponse().getContentAsString()).get(0).get("id").asLong();

        mockMvc.perform(put("/api/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + token("2")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.readFlag").value(true));

        mockMvc.perform(get("/api/notifications/recent").param("userId", "3")
                        .header("Authorization", "Bearer " + token("2")))
                .andExpect(status().isForbidden());
    }
}
