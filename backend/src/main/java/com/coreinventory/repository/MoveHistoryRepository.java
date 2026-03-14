package com.coreinventory.repository;

import com.coreinventory.entity.MoveHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MoveHistoryRepository extends JpaRepository<MoveHistory, Long> {
    List<MoveHistory> findByProductId(Long productId);
    List<MoveHistory> findByType(String type);
    List<MoveHistory> findAllByOrderByDateDesc();
}
