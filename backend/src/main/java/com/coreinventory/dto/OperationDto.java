package com.coreinventory.dto;

import lombok.*;
import java.util.List;

/** DTOs for operation-related requests (Receipts, Deliveries, Transfers). */
public class OperationDto {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ReceiptRequest {
        private String contact;
        private String sourceLocation;
        private Long warehouseId;
        private String scheduledDate;
        private String responsible;
        private List<LineItem> lines;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class DeliveryRequest {
        private String contact;
        private String deliveryAddress;
        private Long warehouseId;
        private String scheduledDate;
        private String responsible;
        private String operationType;
        private List<LineItem> lines;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class TransferRequest {
        private Long sourceLocationId;
        private Long destLocationId;
        private String scheduledDate;
        private String responsible;
        private List<LineItem> lines;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class AdjustmentRequest {
        private Long productId;
        private String location;
        private Integer countedQty;
        private String reason;
        private String responsible;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class LineItem {
        private Long productId;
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
