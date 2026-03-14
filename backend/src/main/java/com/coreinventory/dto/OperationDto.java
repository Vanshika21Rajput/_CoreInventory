package com.coreinventory.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;

/** DTOs for operation-related requests (Receipts, Deliveries, Transfers). */
public class OperationDto {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ReceiptRequest {
        @NotBlank(message = "Contact is required")
        private String contact;
        private String sourceLocation;
        @NotNull(message = "Warehouse ID is required")
        private Long warehouseId;
        private String scheduledDate;
        private String responsible;
        @NotEmpty(message = "At least one line item is required")
        private List<LineItem> lines;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class DeliveryRequest {
        @NotBlank(message = "Contact is required")
        private String contact;
        private String deliveryAddress;
        @NotNull(message = "Warehouse ID is required")
        private Long warehouseId;
        private String scheduledDate;
        private String responsible;
        private String operationType;
        @NotEmpty(message = "At least one line item is required")
        private List<LineItem> lines;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class TransferRequest {
        @NotNull(message = "Source location ID is required")
        private Long sourceLocationId;
        @NotNull(message = "Destination location ID is required")
        private Long destLocationId;
        private String scheduledDate;
        private String responsible;
        @NotEmpty(message = "At least one line item is required")
        private List<LineItem> lines;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class AdjustmentRequest {
        @NotNull(message = "Product ID is required")
        private Long productId;
        private String location;
        @NotNull(message = "Counted quantity is required")
        @Min(0)
        private Integer countedQty;
        private String reason;
        private String responsible;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class LineItem {
        @NotNull(message = "Product ID is required")
        private Long productId;
        @NotNull(message = "Quantity is required")
        @Min(1)
        private Integer quantity;
        private Long locationId;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DashboardStats {
        private long totalProducts;
        private long lowStockCount;
        private long receiptLate;
        private long receiptOps;
        private long toReceive;
        private long deliveryLate;
        private long deliveryWaiting;
        private long deliveryOps;
        private long toDeliver;
        private long pendingTransfers;
    }
}
