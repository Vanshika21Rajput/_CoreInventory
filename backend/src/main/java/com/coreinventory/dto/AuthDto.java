package com.coreinventory.dto;

import jakarta.validation.constraints.*;
import lombok.*;

/** Auth-related request/response DTOs. */
public class AuthDto {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class LoginRequest {
        @NotBlank private String loginId;
        @NotBlank private String password;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class SignupRequest {
        @NotBlank private String name;
        @NotBlank @Size(min = 6, max = 12) private String loginId;
        @NotBlank @Email private String email;
        @NotBlank @Size(min = 8) private String password;
        private String role;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ForgotPasswordRequest {
        @NotBlank @Email private String email;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ResetPasswordRequest {
        @NotBlank @Email private String email;
        @NotBlank private String otp;
        @NotBlank @Size(min = 8) private String newPassword;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ProfileUpdateRequest {
        @NotBlank private String name;
        @Email private String email;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AuthResponse {
        private String token;
        private Long id;
        private String loginId;
        private String name;
        private String email;
        private String role;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class MessageResponse {
        private String message;
        private String otp; // only for demo — remove in production
    }
}
