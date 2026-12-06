package com.autocare.booking;

import com.autocare.booking.dto.BookingSlotResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/public/slots")
@RequiredArgsConstructor
public class PublicSlotController {

    private final SlotService slotService;

    @GetMapping
    public ResponseEntity<List<BookingSlotResponse>> getSlots(
            @RequestParam(required = false) Long serviceCenterId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(slotService.getAvailableSlots(serviceCenterId, date));
    }
}
