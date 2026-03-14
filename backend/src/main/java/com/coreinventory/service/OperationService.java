package com.coreinventory.service;

import com.coreinventory.dto.OperationDto.*;
import com.coreinventory.entity.*;
import com.coreinventory.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Service for core inventory movements: Receipts, Deliveries, Transfers, and Adjustments.
 */
@Service
@RequiredArgsConstructor
public class OperationService {

    private final ReceiptRepository receiptRepo;
    private final DeliveryRepository deliveryRepo;
    private final TransferRepository transferRepo;
    private final AdjustmentRepository adjustmentRepo;
    private final ProductRepository productRepo;
    private final WarehouseRepository warehouseRepo;
    private final LocationRepository locationRepo;
    private final MoveHistoryRepository moveHistoryRepo;

    // ========== Reference Counters ==========
    private String generateRef(String prefix, long count) {
        return prefix + String.format("%04d", count + 1);
    }

    // ========== RECEIPTS ==========
    public List<Receipt> getAllReceipts() { return receiptRepo.findAll(); }
    public Receipt getReceipt(Long id) {
        return receiptRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Receipt not found."));
    }

    @Transactional
    public Receipt createReceipt(ReceiptRequest req) {
        Warehouse wh = warehouseRepo.findById(req.getWarehouseId())
                .orElseThrow(() -> new IllegalArgumentException("Warehouse not found."));

        Receipt receipt = Receipt.builder()
                .reference(generateRef("WH/IN/", receiptRepo.count()))
                .contact(req.getContact())
                .sourceLocation(req.getSourceLocation() != null ? req.getSourceLocation() : "vendor")
                .warehouse(wh)
                .scheduledDate(req.getScheduledDate() != null ? LocalDate.parse(req.getScheduledDate()) : LocalDate.now())
                .responsible(req.getResponsible())
                .status("Draft")
                .build();

        if (req.getLines() != null) {
            for (LineItem li : req.getLines()) {
                Product p = productRepo.findById(li.getProductId()).orElseThrow();
                Location loc = li.getLocationId() != null ? locationRepo.findById(li.getLocationId()).orElse(null) : null;
                receipt.getLines().add(ReceiptLine.builder().receipt(receipt).product(p).quantity(li.getQuantity()).location(loc).build());
            }
        }
        return receiptRepo.save(receipt);
    }

    @Transactional
    public Receipt updateReceipt(Long id, ReceiptRequest req) {
        Receipt receipt = getReceipt(id);
        if (!"Draft".equals(receipt.getStatus())) throw new IllegalStateException("Cannot edit non-draft receipt.");
        receipt.setContact(req.getContact());
        receipt.setScheduledDate(req.getScheduledDate() != null ? LocalDate.parse(req.getScheduledDate()) : receipt.getScheduledDate());
        receipt.setResponsible(req.getResponsible());
        receipt.getLines().clear();
        if (req.getLines() != null) {
            for (LineItem li : req.getLines()) {
                Product p = productRepo.findById(li.getProductId()).orElseThrow();
                Location loc = li.getLocationId() != null ? locationRepo.findById(li.getLocationId()).orElse(null) : null;
                receipt.getLines().add(ReceiptLine.builder().receipt(receipt).product(p).quantity(li.getQuantity()).location(loc).build());
            }
        }
        return receiptRepo.save(receipt);
    }

    @Transactional
    public Receipt validateReceipt(Long id) {
        Receipt receipt = getReceipt(id);
        if ("Draft".equals(receipt.getStatus())) {
            receipt.setStatus("Ready");
        } else if ("Ready".equals(receipt.getStatus())) {
            receipt.setStatus("Done");
            for (ReceiptLine line : receipt.getLines()) {
                Product p = line.getProduct();
                p.setOnHand(p.getOnHand() + line.getQuantity());
                productRepo.save(p);
                moveHistoryRepo.save(MoveHistory.builder()
                        .type("IN").reference(receipt.getReference()).productId(p.getId()).productName(p.getName())
                        .quantity(line.getQuantity()).fromLocation("Vendor").toLocation(receipt.getWarehouse().getName())
                        .date(LocalDateTime.now()).build());
            }
        }
        return receiptRepo.save(receipt);
    }

    @Transactional
    public Receipt cancelReceipt(Long id) {
        Receipt r = getReceipt(id); r.setStatus("Cancelled"); return receiptRepo.save(r);
    }

    // ========== DELIVERIES ==========
    public List<Delivery> getAllDeliveries() { return deliveryRepo.findAll(); }
    public Delivery getDelivery(Long id) {
        return deliveryRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Delivery not found."));
    }

    @Transactional
    public Delivery createDelivery(DeliveryRequest req) {
        Warehouse wh = warehouseRepo.findById(req.getWarehouseId()).orElseThrow();
        Delivery delivery = Delivery.builder()
                .reference(generateRef("WH/OUT/", deliveryRepo.count()))
                .contact(req.getContact()).deliveryAddress(req.getDeliveryAddress()).warehouse(wh)
                .scheduledDate(req.getScheduledDate() != null ? LocalDate.parse(req.getScheduledDate()) : LocalDate.now())
                .responsible(req.getResponsible()).operationType(req.getOperationType()).status("Draft").build();
        if (req.getLines() != null) {
            for (LineItem li : req.getLines()) {
                Product p = productRepo.findById(li.getProductId()).orElseThrow();
                delivery.getLines().add(DeliveryLine.builder().delivery(delivery).product(p).quantity(li.getQuantity()).build());
            }
        }
        return deliveryRepo.save(delivery);
    }

    @Transactional
    public Delivery validateDelivery(Long id) {
        Delivery delivery = getDelivery(id);
        String flow = switch (delivery.getStatus()) {
            case "Draft" -> "Waiting";
            case "Waiting" -> "Ready";
            case "Ready" -> "Done";
            default -> throw new IllegalStateException("Cannot validate delivery in status: " + delivery.getStatus());
        };
        delivery.setStatus(flow);
        if ("Done".equals(flow)) {
            for (DeliveryLine line : delivery.getLines()) {
                Product p = line.getProduct();
                if (p.getOnHand() < line.getQuantity()) throw new IllegalStateException("Insufficient stock for " + p.getName());
                p.setOnHand(p.getOnHand() - line.getQuantity());
                productRepo.save(p);
                moveHistoryRepo.save(MoveHistory.builder()
                        .type("OUT").reference(delivery.getReference()).productId(p.getId()).productName(p.getName())
                        .quantity(line.getQuantity()).fromLocation(delivery.getWarehouse().getName()).toLocation(delivery.getContact())
                        .date(LocalDateTime.now()).build());
            }
        }
        return deliveryRepo.save(delivery);
    }

    @Transactional
    public Delivery cancelDelivery(Long id) {
        Delivery d = getDelivery(id);
        if ("Done".equals(d.getStatus())) throw new IllegalStateException("Cannot cancel completed delivery.");
        d.setStatus("Cancelled");
        return deliveryRepo.save(d);
    }

    // ========== TRANSFERS ==========
    public List<Transfer> getAllTransfers() { return transferRepo.findAll(); }
    public Transfer getTransfer(Long id) {
        return transferRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Transfer not found."));
    }

    @Transactional
    public Transfer createTransfer(TransferRequest req) {
        Location src = locationRepo.findById(req.getSourceLocationId()).orElseThrow();
        Location dst = locationRepo.findById(req.getDestLocationId()).orElseThrow();
        Transfer t = Transfer.builder()
                .reference(generateRef("WH/INT/", transferRepo.count()))
                .sourceLocation(src).destLocation(dst)
                .scheduledDate(req.getScheduledDate() != null ? LocalDate.parse(req.getScheduledDate()) : LocalDate.now())
                .responsible(req.getResponsible()).status("Draft").build();
        if (req.getLines() != null) {
            for (LineItem li : req.getLines()) {
                Product p = productRepo.findById(li.getProductId()).orElseThrow();
                t.getLines().add(TransferLine.builder().transfer(t).product(p).quantity(li.getQuantity()).build());
            }
        }
        return transferRepo.save(t);
    }

    @Transactional
    public Transfer validateTransfer(Long id) {
        Transfer t = getTransfer(id);
        if ("Draft".equals(t.getStatus())) {
            t.setStatus("Ready");
        } else if ("Ready".equals(t.getStatus())) {
            t.setStatus("Done");
            for (TransferLine line : t.getLines()) {
                moveHistoryRepo.save(MoveHistory.builder()
                        .type("TRANSFER").reference(t.getReference()).productId(line.getProduct().getId()).productName(line.getProduct().getName())
                        .quantity(line.getQuantity()).fromLocation(t.getSourceLocation().getName()).toLocation(t.getDestLocation().getName())
                        .date(LocalDateTime.now()).build());
            }
        }
        return transferRepo.save(t);
    }

    @Transactional
    public Transfer cancelTransfer(Long id) {
        Transfer t = getTransfer(id);
        if ("Done".equals(t.getStatus())) throw new IllegalStateException("Cannot cancel completed transfer.");
        t.setStatus("Cancelled");
        return transferRepo.save(t);
    }

    // ========== ADJUSTMENTS & HISTORY ==========
    @Transactional
    public Adjustment createAdjustment(AdjustmentRequest req) {
        Product p = productRepo.findById(req.getProductId()).orElseThrow();
        int recorded = p.getOnHand();
        int delta = req.getCountedQty() - recorded;
        Adjustment adj = Adjustment.builder()
                .reference(generateRef("WH/ADJ/", adjustmentRepo.count()))
                .product(p).productName(p.getName()).location(req.getLocation())
                .recordedQty(recorded).countedQty(req.getCountedQty()).delta(delta)
                .reason(req.getReason()).responsible(req.getResponsible()).build();
        p.setOnHand(req.getCountedQty());
        productRepo.save(p);
        moveHistoryRepo.save(MoveHistory.builder()
                .type("ADJUST").reference(adj.getReference()).productId(p.getId()).productName(p.getName())
                .quantity(delta).fromLocation("Recorded: " + recorded).toLocation("Counted: " + req.getCountedQty())
                .date(LocalDateTime.now()).build());
        return adjustmentRepo.save(adj);
    }

    public List<Adjustment> getAllAdjustments() { return adjustmentRepo.findAll(); }
    public List<MoveHistory> getAllMoveHistory() { return moveHistoryRepo.findAllByOrderByDateDesc(); }
}
