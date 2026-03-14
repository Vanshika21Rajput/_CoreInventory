package com.coreinventory.controller;

import com.coreinventory.dto.OperationDto.AdjustmentRequest;
import com.coreinventory.dto.OperationDto.LineItem;
import com.coreinventory.dto.OperationDto.ReceiptRequest;
import com.coreinventory.entity.Product;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.hamcrest.Matchers.*;

/**
 * Integration tests for inventory operations.
 * Tests run against H2 in-memory database seeded by DataSeeder.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class InventoryControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    // ========== Security Tests ==========

    @Test
    void testGetProductsUnauthenticatedShouldFail() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isForbidden());
    }

    // ========== Warehouse Tests ==========

    @Test
    @Transactional
    @WithMockUser(username = "admin1", roles = {"INVENTORY_MANAGER"})
    void testGetWarehousesAuthenticated() throws Exception {
        mockMvc.perform(get("/api/warehouses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$[0].name").value("Main Warehouse"))
                .andExpect(jsonPath("$[0].shortCode").value("WH"));
    }

    // ========== Product Tests ==========

    @Test
    @WithMockUser(username = "admin1")
    void testCreateNewProduct() throws Exception {
        String randomSku = "TEST" + System.currentTimeMillis();
        Product newProduct = Product.builder()
                .name("Integration Test Item")
                .sku(randomSku)
                .uom("Units")
                .unitCost(99.99)
                .onHand(0)
                .reorderPoint(5)
                .reorderQty(10)
                .build();

        mockMvc.perform(post("/api/products")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newProduct)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.name").value("Integration Test Item"))
                .andExpect(jsonPath("$.sku").value(randomSku));
    }

    @Test
    @WithMockUser(username = "admin1")
    void testGetSeededProducts() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(6))));
    }

    // ========== Dashboard Tests ==========

    @Test
    @WithMockUser(username = "admin1")
    void testGetDashboardStats() throws Exception {
        mockMvc.perform(get("/api/dashboard/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts").isNumber())
                .andExpect(jsonPath("$.lowStockCount").isNumber());
    }

    @Test
    @WithMockUser(username = "admin1")
    void testGetStockAlerts() throws Exception {
        mockMvc.perform(get("/api/dashboard/alerts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    // ========== Receipt Tests ==========

    @Test
    @Transactional
    @WithMockUser(username = "admin1")
    void testCreateAndValidateReceipt() throws Exception {
        // First get a warehouse and product ID
        MvcResult whResult = mockMvc.perform(get("/api/warehouses"))
                .andExpect(status().isOk()).andReturn();
        Long warehouseId = objectMapper.readTree(whResult.getResponse().getContentAsString())
                .get(0).get("id").asLong();

        MvcResult prodResult = mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk()).andReturn();
        Long productId = objectMapper.readTree(prodResult.getResponse().getContentAsString())
                .get(0).get("id").asLong();

        // Create a receipt
        ReceiptRequest req = new ReceiptRequest();
        req.setContact("Test Supplier");
        req.setWarehouseId(warehouseId);
        req.setResponsible("Admin");
        req.setLines(List.of(new LineItem(productId, 25, null)));

        MvcResult createResult = mockMvc.perform(post("/api/receipts")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Draft"))
                .andExpect(jsonPath("$.reference").isString())
                .andReturn();

        Long receiptId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .get("id").asLong();

        // Validate: Draft → Ready
        mockMvc.perform(post("/api/receipts/" + receiptId + "/validate"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Ready"));

        // Validate: Ready → Done (stock should increase)
        mockMvc.perform(post("/api/receipts/" + receiptId + "/validate"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Done"));
    }

    // ========== Cancel Operations Tests ==========

    @Test
    @Transactional
    @WithMockUser(username = "admin1")
    void testCancelDelivery() throws Exception {
        String deliveryJson = """
            {
                "contact": "Test Customer",
                "deliveryAddress": "123 Main St",
                "warehouseId": 1,
                "operationType": "Delivery",
                "lines": [{"productId": 1, "quantity": 1}]
            }
        """;

        String response = mockMvc.perform(post("/api/deliveries")
                .contentType(MediaType.APPLICATION_JSON)
                .content(deliveryJson))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        Long deliveryId = ((Number) com.jayway.jsonpath.JsonPath.read(response, "$.id")).longValue();

        mockMvc.perform(post("/api/deliveries/" + deliveryId + "/cancel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Cancelled"));
    }

    @Test
    @Transactional
    @WithMockUser(username = "admin1")
    void testCancelTransfer() throws Exception {
        String transferJson = """
            {
                "sourceLocationId": 1,
                "destLocationId": 2,
                "lines": [{"productId": 1, "quantity": 1}]
            }
        """;

        String response = mockMvc.perform(post("/api/transfers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(transferJson))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        Long transferId = ((Number) com.jayway.jsonpath.JsonPath.read(response, "$.id")).longValue();

        mockMvc.perform(post("/api/transfers/" + transferId + "/cancel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Cancelled"));
    }

    // ========== Category Tests ==========

    @Test
    @WithMockUser(username = "admin1")
    void testGetCategories() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(4))));
    }

    // ========== Move History Tests ==========

    @Test
    @WithMockUser(username = "admin1")
    void testGetMoveHistory() throws Exception {
        mockMvc.perform(get("/api/move-history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }
}
