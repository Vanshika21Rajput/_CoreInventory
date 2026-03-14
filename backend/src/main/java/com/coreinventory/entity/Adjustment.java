package com.coreinventory.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Stock adjustment — records discrepancy between recorded and counted stock.
 * Reference format: WH/ADJ/xxxx.
 */
@Entity
@Table(name = "adjustments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Adjustment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    private String productName; // denormalized for display

    private String location;

    @Column(nullable = false)
    private Integer recordedQty;

    @Column(nullable = false)
    private Integer countedQty;

    @Column(nullable = false)
    private Integer delta;

    private String reason;
    private String responsible;
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.delta = this.countedQty - this.recordedQty;
    }
}
