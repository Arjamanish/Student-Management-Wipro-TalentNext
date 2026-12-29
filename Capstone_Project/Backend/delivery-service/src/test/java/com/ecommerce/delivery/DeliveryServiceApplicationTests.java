package com.ecommerce.delivery;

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
class DeliveryServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private KafkaTemplate<String, String> kafkaTemplate;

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
    void tracksAndAdvancesDeliveryAndBlocksIdor() throws Exception {
        String jwt = token("2");

        mockMvc.perform(post("/api/deliveries")
                        .header("Authorization", "Bearer " + jwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"orderId":55,"userId":"2","shippingAddress":"42 Oak Lane"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PREPARING"));

        mockMvc.perform(get("/api/deliveries/order/55")
                        .header("Authorization", "Bearer " + token("999")))
                .andExpect(status().isForbidden());

        for (String expected : new String[]{"DISPATCHED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED"}) {
            mockMvc.perform(post("/api/deliveries/order/55/advance")
                            .header("Authorization", "Bearer " + jwt))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value(expected));
        }
    }
}
