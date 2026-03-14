package com.coreinventory.service;

import com.coreinventory.config.JwtUtil;
import com.coreinventory.dto.AuthDto.*;
import com.coreinventory.entity.User;
import com.coreinventory.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

/**
 * Handles user authentication: signup, login, OTP-based password reset, and profile updates.
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    /** Register a new user with validated fields. */
    public AuthResponse signup(SignupRequest req) {
        if (userRepository.existsByLoginId(req.getLoginId())) {
            throw new IllegalArgumentException("Login ID already taken.");
        }
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email already registered.");
        }

        // Password strength: 8+ chars, upper, lower, special
        validatePasswordStrength(req.getPassword());

        User user = User.builder()
                .loginId(req.getLoginId())
                .name(req.getName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .role(req.getRole() != null ? req.getRole() : "Inventory Manager")
                .build();
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getLoginId());
        return buildAuthResponse(user, token);
    }

    /** Authenticate user by loginId + password. */
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByLoginId(req.getLoginId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid Login ID or Password."));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid Login ID or Password.");
        }

        String token = jwtUtil.generateToken(user.getLoginId());
        return buildAuthResponse(user, token);
    }

    /** Send OTP to email (demo: returns OTP in response). */
    public MessageResponse sendOtp(ForgotPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("No account found with that email."));

        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setResetOtp(otp);
        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        return MessageResponse.builder()
                .message("OTP sent to your email.")
                .otp(otp) // Demo-only: shows OTP in response
                .build();
    }

    /** Reset password using OTP. */
    public MessageResponse resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("No account found with that email."));

        if (user.getResetOtp() == null || !user.getResetOtp().equals(req.getOtp())) {
            throw new IllegalArgumentException("Invalid OTP.");
        }
        if (user.getResetOtpExpiry() != null && user.getResetOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("OTP has expired.");
        }

        validatePasswordStrength(req.getNewPassword());
        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        user.setResetOtp(null);
        user.setResetOtpExpiry(null);
        userRepository.save(user);

        return MessageResponse.builder().message("Password reset successfully.").build();
    }

    /** Update user profile (name, email). */
    public AuthResponse updateProfile(Long userId, ProfileUpdateRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        // Check email uniqueness if changed
        if (!user.getEmail().equals(req.getEmail()) && userRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email already in use by another account.");
        }

        user.setName(req.getName());
        user.setEmail(req.getEmail());
        userRepository.save(user);

        return buildAuthResponse(user, null);
    }

    /** Get user profile by ID. */
    public User getProfile(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
    }

    private AuthResponse buildAuthResponse(User user, String token) {
        return AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .loginId(user.getLoginId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    private void validatePasswordStrength(String password) {
        if (password.length() < 8) throw new IllegalArgumentException("Password must be at least 8 characters.");
        if (!password.matches(".*[A-Z].*")) throw new IllegalArgumentException("Password must contain an uppercase letter.");
        if (!password.matches(".*[a-z].*")) throw new IllegalArgumentException("Password must contain a lowercase letter.");
        if (!password.matches(".*[!@#$%^&*(),.?\":{}|<>].*")) throw new IllegalArgumentException("Password must contain a special character.");
    }
}
