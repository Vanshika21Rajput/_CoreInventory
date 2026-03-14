package com.coreinventory.controller;

import com.coreinventory.dto.OperationDto.*;
import com.coreinventory.entity.*;
import com.coreinventory.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for all inventory operations:
 * Receipts, Deliveries, Transfers, Adjustments, Move History, Dashboard stats.
 * Error handling is delegated to {@link com.coreinventory.config.GlobalExceptionHandler}.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService service;

    // ========== DASHBOARD ==========

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        return ResponseEntity.ok(service.getDashboardStats());
    }

    @GetMapping("/dashboard/alerts")
    public ResponseEntity<List<Product>> getStockAlerts() {
        return ResponseEntity.ok(service.getStockAlerts());
    }

    // ========== RECEIPTS ==========

    @GetMapping("/receipts")
    public ResponseEntity<List<Receipt>> getReceipts() {
        return ResponseEntity.ok(service.getAllReceipts());
    }

    @GetMapping("/receipts/{id}")
    public ResponseEntity<Receipt> getReceipt(@PathVariable Long id) {
        return ResponseEntity.ok(service.getReceipt(id));
    }

    @PostMapping("/receipts")
    public ResponseEntity<Receipt> createReceipt(@Valid @RequestBody ReceiptRequest req) {
        return ResponseEntity.ok(service.createReceipt(req));
    }

    @PutMapping("/receipts/{id}")
    public ResponseEntity<Receipt> updateReceipt(@PathVariable Long id, @Valid @RequestBody ReceiptRequest req) {
        return ResponseEntity.ok(service.updateReceipt(id, req));
    }

    @PostMapping("/receipts/{id}/validate")
    public ResponseEntity<Receipt> validateReceipt(@PathVariable Long id) {
        return ResponseEntity.ok(service.validateReceipt(id));
    }

    @PostMapping("/receipts/{id}/cancel")
    public ResponseEntity<Receipt> cancelReceipt(@PathVariable Long id) {
        return ResponseEntity.ok(service.cancelReceipt(id));
    }

    // ========== DELIVERIES ==========

    @GetMapping("/deliveries")
    public ResponseEntity<List<Delivery>> getDeliveries() {
        return ResponseEntity.ok(service.getAllDeliveries());
    }

    @GetMapping("/deliveries/{id}")
    public ResponseEntity<Delivery> getDelivery(@PathVariable Long id) {
        return ResponseEntity.ok(service.getDelivery(id));
    }

    @PostMapping("/deliveries")
    public ResponseEntity<Delivery> createDelivery(@Valid @RequestBody DeliveryRequest req) {
        return ResponseEntity.ok(service.createDelivery(req));
    }

    @PutMapping("/deliveries/{id}")
    public ResponseEntity<Delivery> updateDelivery(@PathVariable Long id, @Valid @RequestBody DeliveryRequest req) {
        return ResponseEntity.ok(service.updateDelivery(id, req));
    }

    @PostMapping("/deliveries/{id}/validate")
    public ResponseEntity<Delivery> validateDelivery(@PathVariable Long id) {
        return ResponseEntity.ok(service.validateDelivery(id));
    }

    @PostMapping("/deliveries/{id}/cancel")
    public ResponseEntity<Delivery> cancelDelivery(@PathVariable Long id) {
        return ResponseEntity.ok(service.cancelDelivery(id));
    }

    // ========== TRANSFERS ==========

    @GetMapping("/transfers")
    public ResponseEntity<List<Transfer>> getTransfers() {
        return ResponseEntity.ok(service.getAllTransfers());
    }

    @GetMapping("/transfers/{id}")
    public ResponseEntity<Transfer> getTransfer(@PathVariable Long id) {
        return ResponseEntity.ok(service.getTransfer(id));
    }

    @PostMapping("/transfers")
    public ResponseEntity<Transfer> createTransfer(@Valid @RequestBody TransferRequest req) {
        return ResponseEntity.ok(service.createTransfer(req));
    }

    @PostMapping("/transfers/{id}/validate")
    public ResponseEntity<Transfer> validateTransfer(@PathVariable Long id) {
        return ResponseEntity.ok(service.validateTransfer(id));
    }

    @PostMapping("/transfers/{id}/cancel")
    public ResponseEntity<Transfer> cancelTransfer(@PathVariable Long id) {
        return ResponseEntity.ok(service.cancelTransfer(id));
    }

    // ========== ADJUSTMENTS ==========

    @GetMapping("/adjustments")
    public ResponseEntity<List<Adjustment>> getAdjustments() {
        return ResponseEntity.ok(service.getAllAdjustments());
    }

    @PostMapping("/adjustments")
    public ResponseEntity<Adjustment> createAdjustment(@Valid @RequestBody AdjustmentRequest req) {
        return ResponseEntity.ok(service.createAdjustment(req));
    }

    // ========== MOVE HISTORY ==========

    @GetMapping("/move-history")
    public ResponseEntity<List<MoveHistory>> getMoveHistory() {
        return ResponseEntity.ok(service.getAllMoveHistory());
    }

    // ========== PRODUCTS ==========

    @GetMapping("/products")
    public ResponseEntity<List<Product>> getProducts() {
        return ResponseEntity.ok(service.getAllProducts());
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<Product> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(service.getProduct(id));
    }

    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@Valid @RequestBody Product product) {
        return ResponseEntity.ok(service.createProduct(product));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @Valid @RequestBody Product product) {
        return ResponseEntity.ok(service.updateProduct(id, product));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        service.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // ========== CATEGORIES ==========

    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getCategories() {
        return ResponseEntity.ok(service.getAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<Category> createCategory(@Valid @RequestBody Category cat) {
        return ResponseEntity.ok(service.createCategory(cat));
    }

    // ========== WAREHOUSES ==========

    @GetMapping("/warehouses")
    public ResponseEntity<List<Warehouse>> getWarehouses() {
        return ResponseEntity.ok(service.getAllWarehouses());
    }

    @GetMapping("/warehouses/{id}")
    public ResponseEntity<Warehouse> getWarehouse(@PathVariable Long id) {
        return ResponseEntity.ok(service.getWarehouse(id));
    }

    @PostMapping("/warehouses")
    public ResponseEntity<Warehouse> createWarehouse(@Valid @RequestBody Warehouse wh) {
        return ResponseEntity.ok(service.createWarehouse(wh));
    }

    @PutMapping("/warehouses/{id}")
    public ResponseEntity<Warehouse> updateWarehouse(@PathVariable Long id, @Valid @RequestBody Warehouse wh) {
        return ResponseEntity.ok(service.updateWarehouse(id, wh));
    }

    @DeleteMapping("/warehouses/{id}")
    public ResponseEntity<Void> deleteWarehouse(@PathVariable Long id) {
        service.deleteWarehouse(id);
        return ResponseEntity.noContent().build();
    }

    // ========== LOCATIONS ==========

    @GetMapping("/locations")
    public ResponseEntity<List<Location>> getLocations() {
        return ResponseEntity.ok(service.getAllLocations());
    }

    @GetMapping("/locations/warehouse/{warehouseId}")
    public ResponseEntity<List<Location>> getLocationsByWarehouse(@PathVariable Long warehouseId) {
        return ResponseEntity.ok(service.getLocationsByWarehouse(warehouseId));
    }

    @PostMapping("/locations/warehouse/{warehouseId}")
    public ResponseEntity<Location> createLocation(@PathVariable Long warehouseId, @Valid @RequestBody Location loc) {
        return ResponseEntity.ok(service.createLocation(warehouseId, loc));
    }

    @PutMapping("/locations/{id}")
    public ResponseEntity<Location> updateLocation(@PathVariable Long id, @Valid @RequestBody Location loc) {
        return ResponseEntity.ok(service.updateLocation(id, loc));
    }

    @DeleteMapping("/locations/{id}")
    public ResponseEntity<Void> deleteLocation(@PathVariable Long id) {
        service.deleteLocation(id);
        return ResponseEntity.noContent().build();
    }
}
