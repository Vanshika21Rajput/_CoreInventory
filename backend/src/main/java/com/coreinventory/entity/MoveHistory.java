package com.coreinventory.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Move history log — records every stock-changing operation.
 * Types: IN (receipt), OUT (delivery), TRANSFER, ADJUST.
 */
@Entity
@Table(name = "move_history", indexes = {
    @Index(name = "idx_move_product", columnList = "productId"),
    @Index(name = "idx_move_type", columnList = "type"),
    @Index(name = "idx_move_date", columnList = "date")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MoveHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 10)
    private String type; // IN, OUT, TRANSFER, ADJUST

    @Column(nullable = false)
    private String reference;

    private Long productId;
    private String productName;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "from_location")
    private String fromLocation;

    @Column(name = "to_location")
    private String toLocation;

    private LocalDateTime date;

    @PrePersist
    protected void onCreate() {
        if (this.date == null) this.date = LocalDateTime.now();
    }
}
