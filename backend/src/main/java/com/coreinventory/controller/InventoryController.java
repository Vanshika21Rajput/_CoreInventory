package com.coreinventory.controller;

import com.coreinventory.dto.OperationDto.*;
import com.coreinventory.entity.*;
import com.coreinventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST controller for all inventory operations:
 * Receipts, Deliveries, Transfers, Adjustments, Move History, Dashboard stats.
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
    public ResponseEntity<List<Receipt>> getReceipts() { return ResponseEntity.ok(service.getAllReceipts()); }

    @GetMapping("/receipts/{id}")
    public ResponseEntity<?> getReceipt(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.getReceipt(id)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/receipts")
    public ResponseEntity<?> createReceipt(@RequestBody ReceiptRequest req) {
        try { return ResponseEntity.ok(service.createReceipt(req)); }
        catch (Exception e) { return badReq(e); }
    }

    @PutMapping("/receipts/{id}")
    public ResponseEntity<?> updateReceipt(@PathVariable Long id, @RequestBody ReceiptRequest req) {
        try { return ResponseEntity.ok(service.updateReceipt(id, req)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/receipts/{id}/validate")
    public ResponseEntity<?> validateReceipt(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.validateReceipt(id)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/receipts/{id}/cancel")
    public ResponseEntity<?> cancelReceipt(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.cancelReceipt(id)); }
        catch (Exception e) { return badReq(e); }
    }

    // ========== DELIVERIES ==========

    @GetMapping("/deliveries")
    public ResponseEntity<List<Delivery>> getDeliveries() { return ResponseEntity.ok(service.getAllDeliveries()); }

    @GetMapping("/deliveries/{id}")
    public ResponseEntity<?> getDelivery(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.getDelivery(id)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/deliveries")
    public ResponseEntity<?> createDelivery(@RequestBody DeliveryRequest req) {
        try { return ResponseEntity.ok(service.createDelivery(req)); }
        catch (Exception e) { return badReq(e); }
    }

    @PutMapping("/deliveries/{id}")
    public ResponseEntity<?> updateDelivery(@PathVariable Long id, @RequestBody DeliveryRequest req) {
        try { return ResponseEntity.ok(service.updateDelivery(id, req)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/deliveries/{id}/validate")
    public ResponseEntity<?> validateDelivery(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.validateDelivery(id)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/deliveries/{id}/cancel")
    public ResponseEntity<?> cancelDelivery(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.cancelDelivery(id)); }
        catch (Exception e) { return badReq(e); }
    }

    // ========== TRANSFERS ==========

    @GetMapping("/transfers")
    public ResponseEntity<List<Transfer>> getTransfers() { return ResponseEntity.ok(service.getAllTransfers()); }

    @GetMapping("/transfers/{id}")
    public ResponseEntity<?> getTransfer(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.getTransfer(id)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/transfers")
    public ResponseEntity<?> createTransfer(@RequestBody TransferRequest req) {
        try { return ResponseEntity.ok(service.createTransfer(req)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/transfers/{id}/validate")
    public ResponseEntity<?> validateTransfer(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.validateTransfer(id)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/transfers/{id}/cancel")
    public ResponseEntity<?> cancelTransfer(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.cancelTransfer(id)); }
        catch (Exception e) { return badReq(e); }
    }

    // ========== ADJUSTMENTS ==========

    @GetMapping("/adjustments")
    public ResponseEntity<List<Adjustment>> getAdjustments() { return ResponseEntity.ok(service.getAllAdjustments()); }

    @PostMapping("/adjustments")
    public ResponseEntity<?> createAdjustment(@RequestBody AdjustmentRequest req) {
        try { return ResponseEntity.ok(service.createAdjustment(req)); }
        catch (Exception e) { return badReq(e); }
    }

    // ========== MOVE HISTORY ==========

    @GetMapping("/move-history")
    public ResponseEntity<List<MoveHistory>> getMoveHistory() { return ResponseEntity.ok(service.getAllMoveHistory()); }

    // ========== PRODUCTS ==========

    @GetMapping("/products")
    public ResponseEntity<List<Product>> getProducts() { return ResponseEntity.ok(service.getAllProducts()); }

    @GetMapping("/products/{id}")
    public ResponseEntity<?> getProduct(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.getProduct(id)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/products")
    public ResponseEntity<?> createProduct(@RequestBody Product product) {
        try { return ResponseEntity.ok(service.createProduct(product)); }
        catch (Exception e) { return badReq(e); }
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, @RequestBody Product product) {
        try { return ResponseEntity.ok(service.updateProduct(id, product)); }
        catch (Exception e) { return badReq(e); }
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        service.deleteProduct(id); return ResponseEntity.noContent().build();
    }

    // ========== CATEGORIES ==========

    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getCategories() { return ResponseEntity.ok(service.getAllCategories()); }

    @PostMapping("/categories")
    public ResponseEntity<Category> createCategory(@RequestBody Category cat) { return ResponseEntity.ok(service.createCategory(cat)); }

    // ========== WAREHOUSES ==========

    @GetMapping("/warehouses")
    public ResponseEntity<List<Warehouse>> getWarehouses() { return ResponseEntity.ok(service.getAllWarehouses()); }

    @GetMapping("/warehouses/{id}")
    public ResponseEntity<?> getWarehouse(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.getWarehouse(id)); }
        catch (Exception e) { return badReq(e); }
    }

    @PostMapping("/warehouses")
    public ResponseEntity<Warehouse> createWarehouse(@RequestBody Warehouse wh) { return ResponseEntity.ok(service.createWarehouse(wh)); }

    @PutMapping("/warehouses/{id}")
    public ResponseEntity<?> updateWarehouse(@PathVariable Long id, @RequestBody Warehouse wh) {
        try { return ResponseEntity.ok(service.updateWarehouse(id, wh)); }
        catch (Exception e) { return badReq(e); }
    }

    @DeleteMapping("/warehouses/{id}")
    public ResponseEntity<?> deleteWarehouse(@PathVariable Long id) {
        service.deleteWarehouse(id); return ResponseEntity.noContent().build();
    }

    // ========== LOCATIONS ==========

    @GetMapping("/locations")
    public ResponseEntity<List<Location>> getLocations() { return ResponseEntity.ok(service.getAllLocations()); }

    @GetMapping("/locations/warehouse/{warehouseId}")
    public ResponseEntity<List<Location>> getLocationsByWarehouse(@PathVariable Long warehouseId) {
        return ResponseEntity.ok(service.getLocationsByWarehouse(warehouseId));
    }

    @PostMapping("/locations/warehouse/{warehouseId}")
    public ResponseEntity<?> createLocation(@PathVariable Long warehouseId, @RequestBody Location loc) {
        try { return ResponseEntity.ok(service.createLocation(warehouseId, loc)); }
        catch (Exception e) { return badReq(e); }
    }

    @PutMapping("/locations/{id}")
    public ResponseEntity<?> updateLocation(@PathVariable Long id, @RequestBody Location loc) {
        try { return ResponseEntity.ok(service.updateLocation(id, loc)); }
        catch (Exception e) { return badReq(e); }
    }

    @DeleteMapping("/locations/{id}")
    public ResponseEntity<?> deleteLocation(@PathVariable Long id) {
        service.deleteLocation(id); return ResponseEntity.noContent().build();
    }

    // ========== Helper ==========

    private ResponseEntity<Map<String, String>> badReq(Exception e) {
        Map<String, String> err = new HashMap<>();
        err.put("error", e.getMessage());
        return ResponseEntity.badRequest().body(err);
    }
}
