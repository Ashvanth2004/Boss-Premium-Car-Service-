package com.autocare.vehicle;

import com.autocare.common.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    Optional<Vehicle> findByVehicleNumber(String vehicleNumber);

    boolean existsByVehicleNumber(String vehicleNumber);

    List<Vehicle> findByVehicleTypeOrderByUpdatedAtDesc(VehicleType vehicleType);

    @Query("""
            SELECT v FROM Vehicle v
            WHERE LOWER(v.vehicleNumber) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(v.brand) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(v.model) LIKE LOWER(CONCAT('%', :q, '%'))
            ORDER BY v.updatedAt DESC
            """)
    List<Vehicle> searchVehicles(@Param("q") String query);
}
