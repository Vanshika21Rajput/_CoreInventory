package com.coreinventory.repository;

import com.coreinventory.entity.Delivery;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
    List<Delivery> findByStatus(String status);

    /** Fetch delivery with lines eagerly to prevent N+1 queries */
    @Override
    @EntityGraph(attributePaths = {"lines", "warehouse"})
    List<Delivery> findAll();

    @Override
    @EntityGraph(attributePaths = {"lines", "warehouse"})
    Optional<Delivery> findById(Long id);
}
