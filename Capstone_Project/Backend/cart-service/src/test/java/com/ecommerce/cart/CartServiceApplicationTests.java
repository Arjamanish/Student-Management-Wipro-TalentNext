package com.ecommerce.cart;

import com.ecommerce.cart.service.CatalogClientService;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CartServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CatalogClientService catalogClient;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private String tokenFor(String userId) {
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
    void usesAuthoritativeProductPriceCalculatesPromoAndBlocksIdor() throws Exception {
        String jwt = tokenFor("2");
        when(catalogClient.getProduct(1L))
                .thenReturn(new CatalogClientService.ProductSnapshot(1L, "Studio Headphones", 100.0, 5, true, false));

        // Client attempts to spoof price=0.01, backend ignores it and enforces 100.0
        MvcResult added = mockMvc.perform(post("/api/cart")
                        .header("Authorization", "Bearer " + jwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":"2","productId":1,"productName":"Spoofed","price":0.01,"quantity":2}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.price").value(100.0))
                .andExpect(jsonPath("$.productName").value("Studio Headphones"))
                .andReturn();

        mockMvc.perform(get("/api/cart/summary").param("userId", "2").param("promoCode", "SAVE10")
                        .header("Authorization", "Bearer " + jwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subtotal").value(200.0))
                .andExpect(jsonPath("$.discount").value(20.0))
                .andExpect(jsonPath("$.total").value(180.0));

        // IDOR check: user 2 cannot access user 999's cart
        mockMvc.perform(get("/api/cart").param("userId", "999")
                        .header("Authorization", "Bearer " + jwt))
                .andExpect(status().isForbidden());

        // Insufficient stock check
        long id = objectMapper.readTree(added.getResponse().getContentAsString()).get("id").asLong();
        mockMvc.perform(put("/api/cart/" + id).param("userId", "2")
                        .header("Authorization", "Bearer " + jwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"quantity\":99}"))
                .andExpect(status().isConflict());

        // Resilience4j fallback handling returns 503 when product catalog is down
        when(catalogClient.getProduct(2L))
                .thenReturn(new CatalogClientService.ProductSnapshot(2L, null, -1, 0, false, true));
        mockMvc.perform(post("/api/cart")
                        .header("Authorization", "Bearer " + jwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":\"2\",\"productId\":2,\"quantity\":1}"))
                .andExpect(status().isServiceUnavailable());
    }
}
