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
 * Core inventory operations service — manages receipts, deliveries, transfers,
 * adjustments, and stock updates. All stock-changing operations are wrapped
 * in transactions and logged to move_history.
 */
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final ReceiptRepository receiptRepo;
    private final DeliveryRepository deliveryRepo;
    private final TransferRepository transferRepo;
    private final AdjustmentRepository adjustmentRepo;
    private final ProductRepository productRepo;
    private final WarehouseRepository warehouseRepo;
    private final LocationRepository locationRepo;
    private final MoveHistoryRepository moveHistoryRepo;
    private final CategoryRepository categoryRepo;

    // ========== Reference Counters (simple sequence) ==========
    private long nextRef(String prefix, long count) { return count + 1; }

    private String generateRef(String prefix, long count) {
        return prefix + String.format("%04d", nextRef(prefix, count));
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
                Product p = productRepo.findById(li.getProductId())
                        .orElseThrow(() -> new IllegalArgumentException("Product not found: " + li.getProductId()));
                Location loc = li.getLocationId() != null ? locationRepo.findById(li.getLocationId()).orElse(null) : null;
                ReceiptLine line = ReceiptLine.builder()
                        .receipt(receipt).product(p).quantity(li.getQuantity()).location(loc).build();
                receipt.getLines().add(line);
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

        // Update lines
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
            // Increase stock for each line and log move history
            for (ReceiptLine line : receipt.getLines()) {
                Product p = line.getProduct();
                p.setOnHand(p.getOnHand() + line.getQuantity());
                productRepo.save(p);

                moveHistoryRepo.save(MoveHistory.builder()
                        .type("IN").reference(receipt.getReference())
                        .productId(p.getId()).productName(p.getName())
                        .quantity(line.getQuantity())
                        .fromLocation("Vendor").toLocation(receipt.getWarehouse().getName())
                        .date(LocalDateTime.now()).build());
            }
        }
        return receiptRepo.save(receipt);
    }

    @Transactional
    public Receipt cancelReceipt(Long id) {
        Receipt receipt = getReceipt(id);
        receipt.setStatus("Cancelled");
        return receiptRepo.save(receipt);
    }

    // ========== DELIVERIES ==========

    public List<Delivery> getAllDeliveries() { return deliveryRepo.findAll(); }

    public Delivery getDelivery(Long id) {
        return deliveryRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Delivery not found."));
    }

    @Transactional
    public Delivery createDelivery(DeliveryRequest req) {
        Warehouse wh = warehouseRepo.findById(req.getWarehouseId())
                .orElseThrow(() -> new IllegalArgumentException("Warehouse not found."));

        Delivery delivery = Delivery.builder()
                .reference(generateRef("WH/OUT/", deliveryRepo.count()))
                .contact(req.getContact()).deliveryAddress(req.getDeliveryAddress())
                .warehouse(wh)
                .scheduledDate(req.getScheduledDate() != null ? LocalDate.parse(req.getScheduledDate()) : LocalDate.now())
                .responsible(req.getResponsible()).operationType(req.getOperationType())
                .status("Draft").build();

        if (req.getLines() != null) {
            for (LineItem li : req.getLines()) {
                Product p = productRepo.findById(li.getProductId()).orElseThrow();
                delivery.getLines().add(DeliveryLine.builder().delivery(delivery).product(p).quantity(li.getQuantity()).build());
            }
        }
        return deliveryRepo.save(delivery);
    }

    @Transactional
    public Delivery updateDelivery(Long id, DeliveryRequest req) {
        Delivery delivery = getDelivery(id);
        if (!"Draft".equals(delivery.getStatus())) throw new IllegalStateException("Cannot edit non-draft delivery.");

        delivery.setContact(req.getContact());
        delivery.setDeliveryAddress(req.getDeliveryAddress());
        delivery.setScheduledDate(req.getScheduledDate() != null ? LocalDate.parse(req.getScheduledDate()) : delivery.getScheduledDate());
        delivery.setResponsible(req.getResponsible());
        delivery.setOperationType(req.getOperationType());

        delivery.getLines().clear();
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
                if (p.getOnHand() < line.getQuantity()) {
                    throw new IllegalStateException("Insufficient stock for " + p.getName() + " (have " + p.getOnHand() + ", need " + line.getQuantity() + ").");
                }
                p.setOnHand(p.getOnHand() - line.getQuantity());
                productRepo.save(p);

                moveHistoryRepo.save(MoveHistory.builder()
                        .type("OUT").reference(delivery.getReference())
                        .productId(p.getId()).productName(p.getName())
                        .quantity(line.getQuantity())
                        .fromLocation(delivery.getWarehouse().getName()).toLocation(delivery.getContact())
                        .date(LocalDateTime.now()).build());
            }
        }
        return deliveryRepo.save(delivery);
    }

    @Transactional
    public Delivery cancelDelivery(Long id) {
        Delivery d = getDelivery(id); d.setStatus("Cancelled"); return deliveryRepo.save(d);
    }

    // ========== TRANSFERS ==========

    public List<Transfer> getAllTransfers() { return transferRepo.findAll(); }
    public Transfer getTransfer(Long id) {
        return transferRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Transfer not found."));
    }

    @Transactional
    public Transfer createTransfer(TransferRequest req) {
        Location src = locationRepo.findById(req.getSourceLocationId()).orElseThrow(() -> new IllegalArgumentException("Source location not found."));
        Location dst = locationRepo.findById(req.getDestLocationId()).orElseThrow(() -> new IllegalArgumentException("Destination location not found."));

        Transfer transfer = Transfer.builder()
                .reference(generateRef("WH/INT/", transferRepo.count()))
                .sourceLocation(src).destLocation(dst)
                .scheduledDate(req.getScheduledDate() != null ? LocalDate.parse(req.getScheduledDate()) : LocalDate.now())
                .responsible(req.getResponsible()).status("Draft").build();

        if (req.getLines() != null) {
            for (LineItem li : req.getLines()) {
                Product p = productRepo.findById(li.getProductId()).orElseThrow();
                transfer.getLines().add(TransferLine.builder().transfer(transfer).product(p).quantity(li.getQuantity()).build());
            }
        }
        return transferRepo.save(transfer);
    }

    @Transactional
    public Transfer validateTransfer(Long id) {
        Transfer transfer = getTransfer(id);
        if ("Draft".equals(transfer.getStatus())) {
            transfer.setStatus("Ready");
        } else if ("Ready".equals(transfer.getStatus())) {
            transfer.setStatus("Done");
            for (TransferLine line : transfer.getLines()) {
                moveHistoryRepo.save(MoveHistory.builder()
                        .type("TRANSFER").reference(transfer.getReference())
                        .productId(line.getProduct().getId()).productName(line.getProduct().getName())
                        .quantity(line.getQuantity())
                        .fromLocation(transfer.getSourceLocation().getName())
                        .toLocation(transfer.getDestLocation().getName())
                        .date(LocalDateTime.now()).build());
            }
        }
        return transferRepo.save(transfer);
    }

    @Transactional
    public Transfer cancelTransfer(Long id) {
        Transfer t = getTransfer(id); t.setStatus("Cancelled"); return transferRepo.save(t);
    }

    // ========== ADJUSTMENTS ==========

    public List<Adjustment> getAllAdjustments() { return adjustmentRepo.findAll(); }

    @Transactional
    public Adjustment createAdjustment(AdjustmentRequest req) {
        Product product = productRepo.findById(req.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));

        int recordedQty = product.getOnHand();
        int delta = req.getCountedQty() - recordedQty;

        Adjustment adj = Adjustment.builder()
                .reference(generateRef("WH/ADJ/", adjustmentRepo.count()))
                .product(product).productName(product.getName())
                .location(req.getLocation()).recordedQty(recordedQty)
                .countedQty(req.getCountedQty()).delta(delta)
                .reason(req.getReason()).responsible(req.getResponsible()).build();
        adjustmentRepo.save(adj);

        // Update product stock
        product.setOnHand(req.getCountedQty());
        productRepo.save(product);

        // Log move
        moveHistoryRepo.save(MoveHistory.builder()
                .type("ADJUST").reference(adj.getReference())
                .productId(product.getId()).productName(product.getName())
                .quantity(delta)
                .fromLocation("Recorded: " + recordedQty).toLocation("Counted: " + req.getCountedQty())
                .date(LocalDateTime.now()).build());

        return adj;
    }

    // ========== MOVE HISTORY ==========

    public List<MoveHistory> getAllMoveHistory() { return moveHistoryRepo.findAllByOrderByDateDesc(); }

    // ========== DASHBOARD ==========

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

    // ========== PRODUCTS ==========

    public List<Product> getAllProducts() { return productRepo.findAll(); }

    public Product getProduct(Long id) {
        return productRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Product not found."));
    }

    @Transactional
    public Product createProduct(Product product) {
        if (productRepo.existsBySku(product.getSku())) {
            throw new IllegalArgumentException("SKU already exists.");
        }
        return productRepo.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, Product updates) {
        Product existing = getProduct(id);
        existing.setName(updates.getName());
        existing.setSku(updates.getSku());
        existing.setCategory(updates.getCategory());
        existing.setUom(updates.getUom());
        existing.setUnitCost(updates.getUnitCost());
        existing.setReorderPoint(updates.getReorderPoint());
        existing.setReorderQty(updates.getReorderQty());
        existing.setDescription(updates.getDescription());
        return productRepo.save(existing);
    }

    @Transactional
    public void deleteProduct(Long id) { productRepo.deleteById(id); }

    public List<Product> getStockAlerts() {
        return productRepo.findAll().stream()
                .filter(p -> p.getOnHand() <= p.getReorderPoint()).toList();
    }

    // ========== CATEGORIES ==========

    public List<Category> getAllCategories() { return categoryRepo.findAll(); }
    public Category createCategory(Category cat) { return categoryRepo.save(cat); }

    // ========== WAREHOUSES ==========

    public List<Warehouse> getAllWarehouses() { return warehouseRepo.findAll(); }
    public Warehouse getWarehouse(Long id) {
        return warehouseRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Warehouse not found."));
    }
    public Warehouse createWarehouse(Warehouse wh) { return warehouseRepo.save(wh); }
    @Transactional
    public Warehouse updateWarehouse(Long id, Warehouse updates) {
        Warehouse wh = getWarehouse(id);
        wh.setName(updates.getName());
        wh.setShortCode(updates.getShortCode());
        wh.setAddress(updates.getAddress());
        return warehouseRepo.save(wh);
    }
    public void deleteWarehouse(Long id) { warehouseRepo.deleteById(id); }

    // ========== LOCATIONS ==========

    public List<Location> getAllLocations() { return locationRepo.findAll(); }
    public List<Location> getLocationsByWarehouse(Long warehouseId) { return locationRepo.findByWarehouseId(warehouseId); }
    @Transactional
    public Location createLocation(Long warehouseId, Location loc) {
        Warehouse wh = getWarehouse(warehouseId);
        loc.setWarehouse(wh);
        return locationRepo.save(loc);
    }
    @Transactional
    public Location updateLocation(Long id, Location updates) {
        Location loc = locationRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Location not found."));
        loc.setName(updates.getName());
        loc.setShortCode(updates.getShortCode());
        return locationRepo.save(loc);
    }
    public void deleteLocation(Long id) { locationRepo.deleteById(id); }
}
