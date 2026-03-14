package com.coreinventory.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * User entity for authentication and profile management.
 * Stores hashed passwords and role-based access info.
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
    private String password; // BCrypt hashed

    @Column(nullable = false, length = 30)
    private String role; // "Inventory Manager" or "Warehouse Staff"

    /** OTP for password reset — transient in DB, stored temporarily */
    private String resetOtp;

    private LocalDateTime resetOtpExpiry;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
