package com.pathology.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record LabTestRequest(
        @NotBlank(message = "Test name is required")
        String name,

        @NotBlank(message = "Test code is required")
        String code,

        @NotBlank(message = "Sample type is required")
        String sampleType,

        @NotBlank(message = "Normal range is required")
        String normalRange,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", message = "Price must be 0 or greater")
        BigDecimal price
) {
}
