package com.coreinventory.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Delivery order (outgoing stock to customer).
 * Status flow: Draft → Waiting → Ready → Done.
 * Reference format: WH/OUT/xxxx.
 */
@Entity
@Table(name = "deliveries", indexes = {
    @Index(name = "idx_delivery_status", columnList = "status"),
    @Index(name = "idx_delivery_warehouse", columnList = "warehouse_id")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Delivery {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reference;

    private String contact;
    private String deliveryAddress;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "Draft"; // Draft, Waiting, Ready, Done, Cancelled

    private LocalDate scheduledDate;

    @ManyToOne
    @JoinColumn(name = "warehouse_id")
    private Warehouse warehouse;

    private String responsible;
    private String operationType;

    @OneToMany(mappedBy = "delivery", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<DeliveryLine> lines = new ArrayList<>();

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
