package com.autocare.mechanic;

import com.autocare.mechanic.dto.MechanicAssignmentRequest;
import com.autocare.mechanic.dto.MechanicAssignmentResponse;
import com.autocare.mechanic.dto.MechanicRequest;
import com.autocare.mechanic.dto.MechanicResponse;

import java.util.List;

public interface MechanicService {

    MechanicResponse createMechanic(MechanicRequest request);

    MechanicResponse updateMechanic(Long id, MechanicRequest request);

    List<MechanicResponse> listMechanics();

    MechanicAssignmentResponse assignMechanicToBooking(Long bookingId, MechanicAssignmentRequest request, String adminUsername);
}
