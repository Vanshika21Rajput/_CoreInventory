package com.coreinventory.repository;

import com.coreinventory.entity.Receipt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReceiptRepository extends JpaRepository<Receipt, Long> {
    List<Receipt> findByStatus(String status);
    long countByStatusNot(String status);
}
