package com.coreinventory.repository;

import com.coreinventory.entity.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface LocationRepository extends JpaRepository<Location, Long> {
    @Query("SELECT l FROM Location l WHERE l.warehouse.id = :warehouseId")
    List<Location> findByWarehouseId(@Param("warehouseId") Long warehouseId);
}
