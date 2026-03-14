package com.coreinventory.service;

import com.coreinventory.dto.OperationDto.DashboardStats;
import com.coreinventory.entity.Delivery;
import com.coreinventory.entity.Product;
import com.coreinventory.entity.Receipt;
import com.coreinventory.entity.Transfer;
import com.coreinventory.repository.DeliveryRepository;
import com.coreinventory.repository.ProductRepository;
import com.coreinventory.repository.ReceiptRepository;
import com.coreinventory.repository.TransferRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

/**
 * Service for computing inventory dashboard statistics.
 * Aggregates data from multiple repositories to provide a real-time snapshot.
 */
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final ProductRepository productRepo;
    private final ReceiptRepository receiptRepo;
    private final DeliveryRepository deliveryRepo;
    private final TransferRepository transferRepo;

    public DashboardStats getDashboardStats() {
        List<Product> products = productRepo.findAll();
        long lowStock = products.stream().filter(p -> p.getOnHand() <= p.getReorderPoint()).count();

        LocalDate today = LocalDate.now();
        List<Receipt> activeReceipts = receiptRepo.findAll().stream()
                .filter(r -> !"Done".equals(r.getStatus()) && !"Cancelled".equals(r.getStatus())).toList();
        List<Delivery> activeDeliveries = deliveryRepo.findAll().stream()
                .filter(d -> !"Done".equals(d.getStatus()) && !"Cancelled".equals(d.getStatus())).toList();
        List<Transfer> activeTransfers = transferRepo.findAll().stream()
                .filter(t -> !"Done".equals(t.getStatus()) && !"Cancelled".equals(t.getStatus())).toList();

        return DashboardStats.builder()
                .totalProducts(products.size())
                .lowStockCount(lowStock)
                .receiptLate(activeReceipts.stream().filter(r -> r.getScheduledDate() != null && r.getScheduledDate().isBefore(today)).count())
                .receiptOps(activeReceipts.size())
                .toReceive(activeReceipts.stream().filter(r -> "Ready".equals(r.getStatus())).count())
                .deliveryLate(activeDeliveries.stream().filter(d -> d.getScheduledDate() != null && d.getScheduledDate().isBefore(today)).count())
                .deliveryWaiting(activeDeliveries.stream().filter(d -> "Waiting".equals(d.getStatus())).count())
                .deliveryOps(activeDeliveries.size())
                .toDeliver(activeDeliveries.stream().filter(d -> "Ready".equals(d.getStatus())).count())
                .pendingTransfers(activeTransfers.size())
                .build();
    }
}
