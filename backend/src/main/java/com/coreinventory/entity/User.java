package com.coreinventory.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * User entity for authentication and profile management.
 * Stores hashed passwords and role-based access info.
 * Sensitive fields (password, OTP) are excluded from JSON serialization.
 */
@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(min = 6, max = 12)
    @Column(unique = true, nullable = false, length = 12)
    private String loginId;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Email
    @Column(unique = true, nullable = false)
    private String email;

    @NotBlank
    @Column(nullable = false)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password; // BCrypt hashed

    @Column(nullable = false, length = 30)
    private String role; // "Inventory Manager" or "Warehouse Staff"

    /** OTP for password reset — never exposed in API responses */
    @JsonIgnore
    private String resetOtp;

    @JsonIgnore
    private LocalDateTime resetOtpExpiry;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
