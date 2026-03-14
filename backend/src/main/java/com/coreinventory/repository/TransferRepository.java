package com.coreinventory.repository;

import com.coreinventory.entity.Transfer;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TransferRepository extends JpaRepository<Transfer, Long> {
    List<Transfer> findByStatus(String status);

    /** Fetch transfer with lines eagerly to prevent N+1 queries */
    @Override
    @EntityGraph(attributePaths = {"lines"})
    List<Transfer> findAll();

    @Override
    @EntityGraph(attributePaths = {"lines"})
    Optional<Transfer> findById(Long id);
}
