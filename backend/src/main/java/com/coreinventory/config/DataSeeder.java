package com.coreinventory.config;

import com.coreinventory.entity.*;
import com.coreinventory.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the database with initial data on first run (only if no users exist).
 * Creates: default user, categories, warehouse+locations, sample products.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepo;
    private final CategoryRepository categoryRepo;
    private final WarehouseRepository warehouseRepo;
    private final LocationRepository locationRepo;
    private final ProductRepository productRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0) {
            log.info("Database already seeded — skipping.");
            return;
        }

        log.info("Seeding database with initial data...");

        // Default admin user
        userRepo.save(User.builder()
                .loginId("admin1")
                .name("Admin User")
                .email("admin@coreinventory.com")
                .password(passwordEncoder.encode("Admin@123"))
                .role("Inventory Manager")
                .build());

        // Categories
        Category furniture = categoryRepo.save(Category.builder().name("Furniture").build());
        Category electronics = categoryRepo.save(Category.builder().name("Electronics").build());
        Category stationery = categoryRepo.save(Category.builder().name("Stationery").build());
        Category rawMaterials = categoryRepo.save(Category.builder().name("Raw Materials").build());

        // Warehouse + Locations
        Warehouse wh = warehouseRepo.save(Warehouse.builder()
                .name("Main Warehouse").shortCode("WH").address("12 Industrial Area, Sector 5").build());
        Location stock1 = locationRepo.save(Location.builder().name("Stock Room 1").shortCode("Stock1").warehouse(wh).build());
        Location stock2 = locationRepo.save(Location.builder().name("Stock Room 2").shortCode("Stock2").warehouse(wh).build());
        Location shelf = locationRepo.save(Location.builder().name("Shelf A").shortCode("ShelfA").warehouse(wh).build());

        // Products
        productRepo.save(Product.builder().name("Office Desk").sku("DESK001").category(furniture).uom("Units").unitCost(4500.0).onHand(35).reorderPoint(5).reorderQty(10).description("Standard office desk").build());
        productRepo.save(Product.builder().name("Office Table").sku("TBL001").category(furniture).uom("Units").unitCost(3200.0).onHand(40).reorderPoint(5).reorderQty(10).description("Conference table").build());
        productRepo.save(Product.builder().name("Steel Rods").sku("STL001").category(rawMaterials).uom("Kg").unitCost(85.0).onHand(200).reorderPoint(50).reorderQty(100).description("10mm steel rods").build());
        productRepo.save(Product.builder().name("Office Chair").sku("CHR001").category(furniture).uom("Units").unitCost(6000.0).onHand(12).reorderPoint(3).reorderQty(5).description("Ergonomic office chair").build());
        productRepo.save(Product.builder().name("Laptop Stand").sku("LPS001").category(electronics).uom("Units").unitCost(1200.0).onHand(2).reorderPoint(5).reorderQty(10).description("Adjustable laptop stand").build());
        productRepo.save(Product.builder().name("Printer Paper").sku("PPR001").category(stationery).uom("Reams").unitCost(350.0).onHand(80).reorderPoint(20).reorderQty(50).description("A4 printer paper").build());

        log.info("Database seeded successfully (1 user, 4 categories, 1 warehouse, 3 locations, 6 products).");
    }
}
