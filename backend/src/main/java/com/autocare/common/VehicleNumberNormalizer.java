package com.autocare.common;

import com.autocare.exception.BusinessValidationException;

import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Normalizes vehicle registration numbers to uppercase alphanumeric strings
 * and validates them against realistic registration plate constraints.
 */
public final class VehicleNumberNormalizer {

    // Requires 5 to 15 uppercase alphanumeric characters, containing at least one letter and one digit.
    private static final Pattern VALID_VEHICLE_NUMBER = Pattern.compile("^(?=.*[A-Z])(?=.*[0-9])[A-Z0-9]{5,15}$");

    private VehicleNumberNormalizer() {
    }

    public static String normalize(String rawVehicleNumber) {
        if (rawVehicleNumber == null) {
            throw new BusinessValidationException("Vehicle registration number is required.");
        }
        String normalized = rawVehicleNumber
                .trim()
                .replaceAll("[\\s-]+", "")
                .toUpperCase(Locale.ROOT);
        if (!VALID_VEHICLE_NUMBER.matcher(normalized).matches()) {
            throw new BusinessValidationException(
                    "Invalid vehicle registration number. Use 5-15 alphanumeric characters containing both letters and digits (e.g., MH12AB1234)."
            );
        }
        return normalized;
    }
}
