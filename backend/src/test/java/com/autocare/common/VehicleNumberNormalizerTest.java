package com.autocare.common;

import com.autocare.exception.BusinessValidationException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class VehicleNumberNormalizerTest {

    @Test
    void normalize_trimsRemovesSpacesAndHyphensAndUppercases() {
        assertEquals("MH12AB1234", VehicleNumberNormalizer.normalize(" mh-12 ab 1234 "));
        assertEquals("KA01EQ9999", VehicleNumberNormalizer.normalize("ka01eq9999"));
    }

    @Test
    void normalize_rejectsNullBlankOrInvalidPlates() {
        assertThrows(BusinessValidationException.class, () -> VehicleNumberNormalizer.normalize(null));
        assertThrows(BusinessValidationException.class, () -> VehicleNumberNormalizer.normalize("   "));
        assertThrows(BusinessValidationException.class, () -> VehicleNumberNormalizer.normalize("AB1"));
        assertThrows(BusinessValidationException.class, () -> VehicleNumberNormalizer.normalize("ABCDEFGH"));
        assertThrows(BusinessValidationException.class, () -> VehicleNumberNormalizer.normalize("12345678"));
        assertThrows(BusinessValidationException.class, () -> VehicleNumberNormalizer.normalize("MH12@1234"));
    }
}
