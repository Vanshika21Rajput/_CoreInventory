package com.coreinventory.service;

import com.coreinventory.entity.Location;
import com.coreinventory.entity.Warehouse;
import com.coreinventory.repository.LocationRepository;
import com.coreinventory.repository.WarehouseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service for managing warehouses and their internal locations.
 */
@Service
@RequiredArgsConstructor
public class WarehouseService {

    private final WarehouseRepository warehouseRepo;
    private final LocationRepository locationRepo;

    public List<Warehouse> getAllWarehouses() { return warehouseRepo.findAll(); }

    public Warehouse getWarehouse(Long id) {
        return warehouseRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Warehouse not found."));
    }

    public Warehouse createWarehouse(Warehouse wh) { return warehouseRepo.save(wh); }

    @Transactional
    public Warehouse updateWarehouse(Long id, Warehouse updates) {
        Warehouse wh = getWarehouse(id);
        wh.setName(updates.getName());
        wh.setShortCode(updates.getShortCode());
        wh.setAddress(updates.getAddress());
        return warehouseRepo.save(wh);
    }

    public void deleteWarehouse(Long id) { warehouseRepo.deleteById(id); }

    public List<Location> getAllLocations() { return locationRepo.findAll(); }

    public List<Location> getLocationsByWarehouse(Long warehouseId) {
        return locationRepo.findByWarehouseId(warehouseId);
    }

    @Transactional
    public Location createLocation(Long warehouseId, Location loc) {
        Warehouse wh = getWarehouse(warehouseId);
        loc.setWarehouse(wh);
        return locationRepo.save(loc);
    }

    @Transactional
    public Location updateLocation(Long id, Location updates) {
        Location loc = locationRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Location not found."));
        loc.setName(updates.getName());
        loc.setShortCode(updates.getShortCode());
        return locationRepo.save(loc);
    }

    public void deleteLocation(Long id) { locationRepo.deleteById(id); }
}
