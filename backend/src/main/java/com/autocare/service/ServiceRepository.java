package com.autocare.service;

import com.autocare.common.ServiceVehicleType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ServiceRepository extends JpaRepository<ServiceItem, Long> {

    Optional<ServiceItem> findByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCase(String code);

    List<ServiceItem> findByActiveTrueOrderByNameAsc();

    List<ServiceItem> findByActiveTrueAndVehicleTypeInOrderByNameAsc(Collection<ServiceVehicleType> vehicleTypes);
}
