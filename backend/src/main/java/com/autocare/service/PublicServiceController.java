package com.autocare.service;

import com.autocare.common.VehicleType;
import com.autocare.service.dto.ServiceCenterResponse;
import com.autocare.service.dto.ServiceResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicServiceController {

    private final ServiceCatalogService serviceCatalogService;

    @GetMapping("/services")
    public ResponseEntity<List<ServiceResponse>> listServices(
            @RequestParam(required = false) VehicleType vehicleType
    ) {
        return ResponseEntity.ok(serviceCatalogService.listPublicServices(vehicleType));
    }

    @GetMapping("/service-centers")
    public ResponseEntity<List<ServiceCenterResponse>> listServiceCenters() {
        return ResponseEntity.ok(serviceCatalogService.listPublicServiceCenters());
    }
}
