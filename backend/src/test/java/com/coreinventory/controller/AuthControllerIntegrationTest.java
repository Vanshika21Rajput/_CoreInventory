package com.coreinventory.controller;

import com.coreinventory.dto.AuthDto.LoginRequest;
import com.coreinventory.dto.AuthDto.SignupRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.hamcrest.Matchers.notNullValue;

/**
 * Integration tests for authentication endpoints.
 * Uses H2 in-memory database via @ActiveProfiles("test").
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testSuccessfulLogin() throws Exception {
        // DataSeeder pre-seeds "admin1" / "Admin@123"
        LoginRequest loginRequest = new LoginRequest("admin1", "Admin@123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andExpect(jsonPath("$.loginId").value("admin1"));
    }

    @Test
    void testFailedLogin() throws Exception {
        LoginRequest loginRequest = new LoginRequest("admin1", "WrongPassword!");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Invalid Login ID or Password."));
    }

    @Test
    void testSuccessfulSignup() throws Exception {
        // Generate a valid loginId: 6-12 alphanumeric chars (no hyphens)
        String uniqueId = "tuser" + (System.currentTimeMillis() % 1000000);
        // Ensure it stays within 6-12 chars
        if (uniqueId.length() > 12) uniqueId = uniqueId.substring(0, 12);

        SignupRequest signupReq = new SignupRequest();
        signupReq.setLoginId(uniqueId);
        signupReq.setName("New User");
        signupReq.setEmail("user" + System.currentTimeMillis() + "@example.com");
        signupReq.setPassword("StrongPass123!");
        signupReq.setRole("Warehouse Staff");

        mockMvc.perform(post("/api/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andExpect(jsonPath("$.loginId").value(uniqueId));
    }

    @Test
    void testDuplicateSignup() throws Exception {
        // Trying to register with the existing "admin1" loginId should fail
        SignupRequest signupReq = new SignupRequest();
        signupReq.setLoginId("admin1");
        signupReq.setName("Duplicate User");
        signupReq.setEmail("dup" + System.currentTimeMillis() + "@example.com");
        signupReq.setPassword("StrongPass123!");
        signupReq.setRole("Warehouse Staff");

        mockMvc.perform(post("/api/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Login ID already taken."));
    }

    @Test
    void testSignupWeakPassword() throws Exception {
        SignupRequest signupReq = new SignupRequest();
        signupReq.setLoginId("weakpw");
        signupReq.setName("Weak Password User");
        signupReq.setEmail("weak" + System.currentTimeMillis() + "@example.com");
        signupReq.setPassword("short");
        signupReq.setRole("Warehouse Staff");

        mockMvc.perform(post("/api/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupReq)))
                .andExpect(status().isBadRequest());
    }
}
