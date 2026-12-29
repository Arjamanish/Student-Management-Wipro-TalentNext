package com.ecommerce.product;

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
class ProductServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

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
    void listsPaginatesAndEnforcesAdminRbac() throws Exception {
        mockMvc.perform(get("/api/products").param("category", "Electronics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].category").value("Electronics"));

        mockMvc.perform(get("/api/products/paged").param("page", "0").param("size", "4"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(4))
                .andExpect(jsonPath("$.totalElements").value(8));

        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + tokenFor("CUSTOMER", "2"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Test Item","description":"Desc","category":"Home","price":12.5,"stock":5}
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + tokenFor("ADMIN", "1"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Stoneware Vase","description":"Handcrafted vase","category":"Home","price":42.0,"stock":10,"imageUrls":["https://example.com/1.jpg","https://example.com/2.jpg"]}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Stoneware Vase"))
                .andExpect(jsonPath("$.images.length()").value(2));
    }

    @Test
    void wishlistIdorProtectionAndReviewsWork() throws Exception {
        String userToken = tokenFor("CUSTOMER", "2");

        mockMvc.perform(post("/api/wishlist")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":"2","productId":1,"productName":"Studio Wireless Headphones","price":149.99,"category":"Electronics"}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/wishlist").param("userId", "999")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/products/1/reviews")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":"2","reviewerName":"Tester","rating":5,"comment":"Great sound!"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rating").value(5));

        mockMvc.perform(get("/api/products/1/reviews"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].comment").value("Great sound!"));
    }
}
