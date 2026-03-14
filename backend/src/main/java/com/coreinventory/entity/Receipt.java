package com.coreinventory.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Receipt (incoming stock from vendor).
 * Status flow: Draft → Ready → Done.
 * Reference format: WH/IN/xxxx.
 */
@Entity
@Table(name = "receipts", indexes = {
    @Index(name = "idx_receipt_status", columnList = "status"),
    @Index(name = "idx_receipt_warehouse", columnList = "warehouse_id"),
    @Index(name = "idx_receipt_created", columnList = "createdAt")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Receipt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reference;

    private String contact; // supplier name

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "Draft"; // Draft, Ready, Done, Cancelled

    private LocalDate scheduledDate;

    private String sourceLocation; // "vendor" by default

    @ManyToOne
    @JoinColumn(name = "warehouse_id")
    private Warehouse warehouse;

    private String responsible;

    @OneToMany(mappedBy = "receipt", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ReceiptLine> lines = new ArrayList<>();

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.sourceLocation == null) this.sourceLocation = "vendor";
    }
}
