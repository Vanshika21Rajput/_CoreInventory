package com.coreinventory.service;

import com.coreinventory.entity.Category;
import com.coreinventory.entity.Product;
import com.coreinventory.repository.CategoryRepository;
import com.coreinventory.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service for managing product catalog and categories.
 */
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepo;
    private final CategoryRepository categoryRepo;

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

    public List<Category> getAllCategories() { return categoryRepo.findAll(); }
    public Category createCategory(Category cat) { return categoryRepo.save(cat); }
}
