package com.autocare;

import com.autocare.admin.Admin;
import com.autocare.admin.AdminRepository;
import com.autocare.booking.BookingSlot;
import com.autocare.booking.BookingSlotRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SlotAndMechanicIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private AdminRepository adminRepository;
    @Autowired private BookingSlotRepository slotRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        if (adminRepository.findByUsernameIgnoreCase("slotadmin").isEmpty()) {
            adminRepository.save(Admin.builder()
                    .username("slotadmin")
                    .email("slotadmin@autocare.local")
                    .passwordHash(passwordEncoder.encode("SlotAdmin@2026"))
                    .fullName("Slot Admin")
                    .role("ADMIN")
                    .active(true)
                    .build());
        }
        MvcResult loginRes = mockMvc.perform(post("/api/admin/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"usernameOrEmail\":\"slotadmin\",\"password\":\"SlotAdmin@2026\"}"))
                .andExpect(status().isOk())
                .andReturn();
        adminToken = objectMapper.readTree(loginRes.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    void enforcesSlotCapacityReleasesOnRejectAndBlocksMechanicConflict() throws Exception {
        LocalDate testDate = LocalDate.now().plusDays(5);

        // Initialize slots for testDate and tighten capacity of first slot (08:00-11:00) to 1
        mockMvc.perform(get("/api/public/slots").param("serviceCenterId", "1").param("date", testDate.toString()))
                .andExpect(status().isOk());

        BookingSlot morningSlot = slotRepository.findByServiceCenterIdAndSlotDateOrderByStartTimeAsc(1L, testDate)
                .get(0);
        morningSlot.setMaxCapacity(1);
        slotRepository.save(morningSlot);

        // Booking 1 claims the only spot in morningSlot
        String b1 = """
                {
                  "vehicleNumber": "KA01AA1111",
                  "vehicleType": "CAR",
                  "brand": "Hyundai",
                  "model": "i20",
                  "serviceCenterId": 1,
                  "slotId": %d,
                  "serviceIds": [1],
                  "bookingDate": "%s",
                  "expectedDropoffAt": "%sT09:00:00",
                  "expectedPickupAt": "%sT13:00:00"
                }
                """.formatted(morningSlot.getId(), testDate, testDate, testDate);

        MvcResult b1Res = mockMvc.perform(post("/api/public/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(b1))
                .andExpect(status().isCreated())
                .andReturn();
        long b1Id = objectMapper.readTree(b1Res.getResponse().getContentAsString()).get("id").asLong();

        // Booking 2 for a different vehicle in the same full slot must fail with 409 Conflict
        String b2 = """
                {
                  "vehicleNumber": "KA01BB2222",
                  "vehicleType": "CAR",
                  "brand": "Tata",
                  "model": "Altroz",
                  "serviceCenterId": 1,
                  "slotId": %d,
                  "serviceIds": [1],
                  "bookingDate": "%s",
                  "expectedDropoffAt": "%sT09:00:00",
                  "expectedPickupAt": "%sT13:00:00"
                }
                """.formatted(morningSlot.getId(), testDate, testDate, testDate);

        mockMvc.perform(post("/api/public/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(b2))
                .andExpect(status().isConflict());

        // Reject Booking 1 -> releases slot capacity
        mockMvc.perform(patch("/api/admin/bookings/" + b1Id + "/reject")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"remarks\":\"Customer requested reschedule\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJECTED"));

        // Booking 2 now succeeds in the released slot!
        MvcResult b2Res = mockMvc.perform(post("/api/public/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(b2))
                .andExpect(status().isCreated())
                .andReturn();
        long b2Id = objectMapper.readTree(b2Res.getResponse().getContentAsString()).get("id").asLong();

        // Confirm b2 and assign mechanic 2
        mockMvc.perform(patch("/api/admin/bookings/" + b2Id + "/confirm")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/admin/bookings/" + b2Id + "/assign-mechanic")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"mechanicId\":2}"))
                .andExpect(status().isCreated());

        // Create Booking 3 in afternoon slot overlapping b2's pickup window (11:00-14:00)
        BookingSlot secondSlot = slotRepository.findByServiceCenterIdAndSlotDateOrderByStartTimeAsc(1L, testDate).get(1);
        String b3 = """
                {
                  "vehicleNumber": "KA01CC3333",
                  "vehicleType": "CAR",
                  "brand": "Kia",
                  "model": "Seltos",
                  "serviceCenterId": 1,
                  "slotId": %d,
                  "serviceIds": [1],
                  "bookingDate": "%s",
                  "expectedDropoffAt": "%sT11:30:00",
                  "expectedPickupAt": "%sT15:00:00"
                }
                """.formatted(secondSlot.getId(), testDate, testDate, testDate);

        MvcResult b3Res = mockMvc.perform(post("/api/public/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(b3))
                .andExpect(status().isCreated())
                .andReturn();
        long b3Id = objectMapper.readTree(b3Res.getResponse().getContentAsString()).get("id").asLong();

        // Assigning occupied mechanic 2 to overlapping booking b3 must fail with 409 Conflict!
        mockMvc.perform(post("/api/admin/bookings/" + b3Id + "/assign-mechanic")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"mechanicId\":2}"))
                .andExpect(status().isConflict());
    }
}
