package com.coreinventory.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

/**
 * Product entity with stock tracking metadata.
 * Actual stock quantities are computed from move history / operations.
 */
@Entity
@Table(name = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Column(nullable = false, unique = true, length = 30)
    private String sku;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(nullable = false, length = 20)
    private String uom; // Units, Kg, Liters, etc.

    @DecimalMin("0.0")
    private Double unitCost;

    /** Current on-hand stock (denormalized for performance; updated on each operation) */
    @Column(nullable = false)
    @Builder.Default
    private Integer onHand = 0;

    @Min(0)
    @Column(nullable = false)
    @Builder.Default
    private Integer reorderPoint = 5;

    @Min(0)
    @Column(nullable = false)
    @Builder.Default
    private Integer reorderQty = 10;

    private String description;
}
