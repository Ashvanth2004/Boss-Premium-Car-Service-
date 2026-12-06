package com.autocare.admin;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AdminRepository extends JpaRepository<Admin, Long> {

    Optional<Admin> findByUsernameIgnoreCase(String username);

    Optional<Admin> findByEmailIgnoreCase(String email);

    @Query("SELECT a FROM Admin a WHERE LOWER(a.username) = LOWER(:identifier) OR LOWER(a.email) = LOWER(:identifier)")
    Optional<Admin> findByUsernameOrEmailIgnoreCase(@Param("identifier") String identifier);
}
