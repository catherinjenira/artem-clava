package com.artemclava.studio.dto;

import com.artemclava.studio.model.QuoteStatus;
import com.fasterxml.jackson.annotation.JsonProperty;

public record QuoteSubmissionResponse(
    String id,
    QuoteStatus status,
    @JsonProperty("email_sent") boolean emailSent,
    @JsonProperty("recipient_email") String recipientEmail
) {
}
