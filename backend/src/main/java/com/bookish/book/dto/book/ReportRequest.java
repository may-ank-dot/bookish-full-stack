package com.bookish.book.dto.book;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.stereotype.Service;

public record ReportRequest(
        @NotBlank(message = "Report reason is required")
        @Size(max = 100)
        String reason,

        @Size(max = 500, message = "Details must be under 500 characters")
        String details
) {
}
