package com.autocare.service;

import com.autocare.common.VehicleType;
import com.autocare.service.dto.ServiceCenterResponse;
import com.autocare.service.dto.ServiceRequest;
import com.autocare.service.dto.ServiceResponse;

import java.util.List;

public interface ServiceCatalogService {

    List<ServiceResponse> listPublicServices(VehicleType vehicleType);

    List<ServiceCenterResponse> listPublicServiceCenters();

    List<ServiceResponse> listAllServices();

    ServiceResponse createService(ServiceRequest request);

    ServiceResponse updateService(Long id, ServiceRequest request);

    void deleteService(Long id);
}
