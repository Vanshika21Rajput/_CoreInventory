package com.coreinventory.repository;

import com.coreinventory.entity.Receipt;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ReceiptRepository extends JpaRepository<Receipt, Long> {
    List<Receipt> findByStatus(String status);
    long countByStatusNot(String status);

    /** Fetch receipt with lines eagerly to prevent N+1 queries */
    @Override
    @EntityGraph(attributePaths = {"lines", "warehouse"})
    List<Receipt> findAll();

    @Override
    @EntityGraph(attributePaths = {"lines", "warehouse"})
    Optional<Receipt> findById(Long id);
}
