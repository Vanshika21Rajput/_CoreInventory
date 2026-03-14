package com.coreinventory.service;

import com.coreinventory.dto.AuthDto.SignupRequest;
import com.coreinventory.entity.User;
import com.coreinventory.config.JwtUtil;
import com.coreinventory.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for AuthService, focusing on password-validation rules
 * and signup edge cases.
 */
@SpringBootTest
@ActiveProfiles("test")
public class AuthServiceTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    // ──── Password Validation ────

    @Test
    @DisplayName("Reject password shorter than 8 characters")
    void rejectShortPassword() {
        SignupRequest req = buildSignup("short1", "short1@test.com", "Ab!1");
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.signup(req));
        assertTrue(ex.getMessage().contains("at least 8 characters"));
    }

    @Test
    @DisplayName("Reject password without uppercase letter")
    void rejectNoUppercase() {
        SignupRequest req = buildSignup("noupper1", "noupper1@test.com", "lowercase1!");
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.signup(req));
        assertTrue(ex.getMessage().contains("uppercase"));
    }

    @Test
    @DisplayName("Reject password without lowercase letter")
    void rejectNoLowercase() {
        SignupRequest req = buildSignup("nolow1", "nolow1@test.com", "UPPERCASE1!");
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.signup(req));
        assertTrue(ex.getMessage().contains("lowercase"));
    }

    @Test
    @DisplayName("Reject password without special character")
    void rejectNoSpecialChar() {
        SignupRequest req = buildSignup("nospec1", "nospec1@test.com", "NoSpecial1");
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.signup(req));
        assertTrue(ex.getMessage().contains("special character"));
    }

    @ParameterizedTest
    @DisplayName("Accept valid strong passwords")
    @ValueSource(strings = {"StrongP@ss1", "MyP@ssw0rd!", "V3ry$ecure"})
    void acceptStrongPasswords(String password) {
        // Generate unique login/email per iteration
        String id = "valid" + System.nanoTime() % 100000;
        if (id.length() > 12) id = id.substring(0, 12);
        SignupRequest req = buildSignup(id, id + "@test.com", password);
        assertDoesNotThrow(() -> authService.signup(req));
    }

    // ──── Duplicate Detection ────

    @Test
    @DisplayName("Reject duplicate loginId")
    void rejectDuplicateLoginId() {
        SignupRequest req = buildSignup("admin1", "newmail@test.com", "StrongPass1!");
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.signup(req));
        assertEquals("Login ID already taken.", ex.getMessage());
    }

    @Test
    @DisplayName("Reject duplicate email")
    void rejectDuplicateEmail() {
        // First create a unique user
        String id1 = "dup" + System.nanoTime() % 100000;
        if (id1.length() > 12) id1 = id1.substring(0, 12);
        String email = id1 + "@dup.com";
        authService.signup(buildSignup(id1, email, "StrongPass1!"));

        // Then try to register with same email
        String id2 = "dup2" + System.nanoTime() % 100000;
        if (id2.length() > 12) id2 = id2.substring(0, 12);
        SignupRequest req2 = buildSignup(id2, email, "StrongPass2!");
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.signup(req2));
        assertEquals("Email already registered.", ex.getMessage());
    }

    // ──── Login Validation ────

    @Test
    @DisplayName("Login with wrong password returns error")
    void rejectWrongPassword() {
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.login(new com.coreinventory.dto.AuthDto.LoginRequest("admin1", "WrongP@ss1")));
        assertEquals("Invalid Login ID or Password.", ex.getMessage());
    }

    @Test
    @DisplayName("Login with non-existent user returns error")
    void rejectNonExistentUser() {
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.login(new com.coreinventory.dto.AuthDto.LoginRequest("noexist99", "Pass@123")));
        assertEquals("Invalid Login ID or Password.", ex.getMessage());
    }

    // ──── Helper ────

    private SignupRequest buildSignup(String loginId, String email, String password) {
        SignupRequest req = new SignupRequest();
        req.setLoginId(loginId);
        req.setName("Test User");
        req.setEmail(email);
        req.setPassword(password);
        req.setRole("Warehouse Staff");
        return req;
    }
}
