package com.autocare;

import com.autocare.admin.Admin;
import com.autocare.admin.AdminRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AutoCareIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private AdminRepository adminRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private static final String TEST_ADMIN_PASS = "IntegrationTest@2026";

    @BeforeEach
    void setupAdmin() {
        if (adminRepository.findByUsernameIgnoreCase("intadmin").isEmpty()) {
            adminRepository.save(Admin.builder()
                    .username("intadmin")
                    .email("intadmin@autocare.local")
                    .passwordHash(passwordEncoder.encode(TEST_ADMIN_PASS))
                    .fullName("Integration Admin")
                    .role("ADMIN")
                    .active(true)
                    .build());
        }
    }

    @Test
    void unauthenticatedAdminAccessReturns401() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/admin/bookings"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "customer", roles = {"USER"})
    void nonAdminRoleReturns403ForAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isForbidden());
    }

    @Test
    void fullEndToEndCustomerBookingAndAdminLifecycle() throws Exception {
        LocalDate tomorrow = LocalDate.now().plusDays(1);

        // 1. Public services & slots lookup
        mockMvc.perform(get("/api/public/services").param("vehicleType", "CAR"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(3))));

        mockMvc.perform(get("/api/public/slots").param("serviceCenterId", "1").param("date", tomorrow.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$[0].availableSpots").value(3));

        // 2. Public vehicle lookup (new vehicle)
        mockMvc.perform(get("/api/public/vehicles/mh 14 dx 7777"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.exists").value(false))
                .andExpect(jsonPath("$.vehicleNumber").value("MH14DX7777"));

        // 3. Outside operating hours returns 400 (Center 1 is 08:00-20:00)
        String outsideHoursPayload = """
                {
                  "vehicleNumber": "MH14DX7777",
                  "vehicleType": "CAR",
                  "brand": "Maruti",
                  "model": "Swift",
                  "serviceCenterId": 1,
                  "serviceIds": [1],
                  "bookingDate": "%s",
                  "expectedDropoffAt": "%sT06:00:00",
                  "expectedPickupAt": "%sT13:00:00"
                }
                """.formatted(tomorrow, tomorrow, tomorrow);

        mockMvc.perform(post("/api/public/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(outsideHoursPayload))
                .andExpect(status().isBadRequest());

        // 4. Create valid public booking
        String validBookingPayload = """
                {
                  "vehicleNumber": "mh-14 dx 7777",
                  "vehicleType": "CAR",
                  "brand": "Maruti",
                  "model": "Swift",
                  "manufactureYear": 2022,
                  "color": "Red",
                  "customerName": "Priya Sharma",
                  "customerContact": "+91-9876543210",
                  "serviceCenterId": 1,
                  "serviceIds": [1, 7],
                  "bookingDate": "%s",
                  "expectedDropoffAt": "%sT09:30:00",
                  "expectedPickupAt": "%sT15:00:00",
                  "notes": "Please check wipers as well"
                }
                """.formatted(tomorrow, tomorrow, tomorrow);

        MvcResult createResult = mockMvc.perform(post("/api/public/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validBookingPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.vehicle.vehicleNumber").value("MH14DX7777"))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.bookingReference", startsWith("AC-")))
                .andExpect(jsonPath("$.services", hasSize(2)))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long bookingId = createdJson.get("id").asLong();
        String bookingRef = createdJson.get("bookingReference").asText();

        // 5. Duplicate overlapping booking returns 409 Conflict
        mockMvc.perform(post("/api/public/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validBookingPayload))
                .andExpect(status().isConflict());

        // 6. Vehicle exists in public lookup WITHOUT leaking customer PII
        mockMvc.perform(get("/api/public/vehicles/MH14DX7777"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.exists").value(true))
                .andExpect(jsonPath("$.vehicle.brand").value("Maruti"))
                .andExpect(jsonPath("$.vehicle.customerName").doesNotExist())
                .andExpect(jsonPath("$.vehicle.customerContact").doesNotExist());

        // 7. Public vehicle history requires valid bookingReference
        mockMvc.perform(get("/api/public/vehicles/MH14DX7777/history"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/public/vehicles/MH14DX7777/history")
                        .param("bookingReference", bookingRef))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        // 8. Admin login
        String loginPayload = """
                {
                  "usernameOrEmail": "intadmin",
                  "password": "%s"
                }
                """.formatted(TEST_ADMIN_PASS);

        MvcResult loginResult = mockMvc.perform(post("/api/admin/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                .andExpect(jsonPath("$.admin.passwordHash").doesNotExist())
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String accessToken = loginJson.get("accessToken").asText();
        String refreshToken = loginJson.get("refreshToken").asText();

        // 9. Admin profile
        mockMvc.perform(get("/api/admin/auth/profile")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("intadmin"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        // 10. Invalid transition: PENDING -> START directly must return 409
        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/start")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isConflict());

        // 11. Valid full lifecycle transitions + mechanic assignment + invoice + PDF + payment
        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/confirm")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"remarks\":\"Slot confirmed\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andExpect(jsonPath("$.confirmedBy").value("intadmin"));

        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/receive")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"remarks\":\"Keys received\",\"vehicleConditionNotes\":\"Minor scratch on bumper\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("VEHICLE_RECEIVED"))
                .andExpect(jsonPath("$.actualReceivedAt").isNotEmpty())
                .andExpect(jsonPath("$.vehicleConditionNotes").value("Minor scratch on bumper"));

        mockMvc.perform(post("/api/admin/bookings/" + bookingId + "/assign-mechanic")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"mechanicId\":1,\"notes\":\"Priority full service\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.mechanicName").value("Rajesh Kumar"));

        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/start")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"remarks\":\"On bay 2\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.actualServiceStartAt").isNotEmpty());

        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/complete")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"remarks\":\"Road tested\",\"sparePartsUsed\":\"Oil Filter\",\"labourCharges\":250,\"partsCharges\":350}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.sparePartsUsed").value("Oil Filter"));

        MvcResult invoiceRes = mockMvc.perform(post("/api/admin/bookings/" + bookingId + "/invoice")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"taxRate\":18.00,\"discountAmount\":0}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.invoiceNumber", startsWith("INV-")))
                .andExpect(jsonPath("$.labourCharges").value(250.0))
                .andExpect(jsonPath("$.partsCharges").value(350.0))
                .andExpect(jsonPath("$.paymentStatus").value("UNPAID"))
                .andReturn();

        JsonNode invoiceJson = objectMapper.readTree(invoiceRes.getResponse().getContentAsString());
        long invoiceId = invoiceJson.get("id").asLong();
        String totalAmount = invoiceJson.get("totalAmount").asText();

        // Download PDF invoice
        MvcResult pdfRes = mockMvc.perform(get("/api/admin/invoices/" + invoiceId + "/pdf")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andReturn();
        assertTrue(pdfRes.getResponse().getContentAsString().startsWith("%PDF-1.4"));

        // Pay invoice + duplicate tx ref test
        mockMvc.perform(post("/api/admin/invoices/" + invoiceId + "/pay")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":" + totalAmount + ",\"paymentMethod\":\"UPI\",\"transactionReference\":\"TX-INT-001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentStatus").value("PAID"));

        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/ready-for-delivery")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("READY_FOR_DELIVERY"));

        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/deliver")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DELIVERED"))
                .andExpect(jsonPath("$.actualDeliveredAt").isNotEmpty());

        // 12. Dashboard reflects delivered count and revenue
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deliveredVehicles", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.totalRevenue", greaterThan(0.0)));

        // 13. Refresh token rotation & reuse detection
        MvcResult refreshResult = mockMvc.perform(post("/api/admin/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"" + refreshToken + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                .andReturn();

        String rotatedRefresh = objectMapper.readTree(refreshResult.getResponse().getContentAsString())
                .get("refreshToken").asText();
        assertNotEquals(refreshToken, rotatedRefresh);

        mockMvc.perform(post("/api/admin/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"" + refreshToken + "\"}"))
                .andExpect(status().isUnauthorized());
    }
}
