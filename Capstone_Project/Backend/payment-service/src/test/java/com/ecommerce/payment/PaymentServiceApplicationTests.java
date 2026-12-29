package com.ecommerce.payment;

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

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class PaymentServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private KafkaTemplate<String, String> kafkaTemplate;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private String token(String role, String userId) {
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
    void processesPaymentFailureAndRefundWorkflows() throws Exception {
        String userJwt = token("CUSTOMER", "2");
        String adminJwt = token("ADMIN", "1");

        mockMvc.perform(post("/api/payments")
                        .header("Authorization", "Bearer " + userJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"orderId":101,"userId":"2","amount":99.99,"paymentMethod":"UPI","idempotencyKey":"pay-101","simulateFailure":false}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SUCCESSFUL"))
                .andExpect(jsonPath("$.paymentMethod").value("UPI"));

        verify(kafkaTemplate).send(eq("payment.successful"), org.mockito.ArgumentMatchers.contains("PaymentSuccessfulEvent"));

        mockMvc.perform(post("/api/payments")
                        .header("Authorization", "Bearer " + userJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"orderId":102,"userId":"2","amount":49.99,"paymentMethod":"CARD","simulateFailure":true}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("FAILED"));

        verify(kafkaTemplate).send(eq("payment.failed"), org.mockito.ArgumentMatchers.contains("PaymentFailedEvent"));

        mockMvc.perform(post("/api/payments/order/101/refund")
                        .header("Authorization", "Bearer " + userJwt))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/payments/order/101/refund")
                        .header("Authorization", "Bearer " + adminJwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REFUNDED"));
    }
}
