package com.autocare.mechanic;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MechanicRepository extends JpaRepository<Mechanic, Long> {

    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);

    List<Mechanic> findByActiveTrueOrderByFullNameAsc();
}
