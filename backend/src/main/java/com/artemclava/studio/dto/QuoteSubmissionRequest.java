package com.artemclava.studio.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record QuoteSubmissionRequest(
    @NotBlank(message = "Please enter your name.")
    @Size(max = 120, message = "Name must be 120 characters or fewer.")
    String name,

    @Size(max = 254)
    String email,

    @Size(max = 40)
    String phone,

    @Size(max = 254)
    String contact,

    @Size(max = 160)
    String topic,

    @JsonProperty("space_details")
    @Size(max = 240)
    String spaceDetails,

    @JsonProperty("selected_artwork")
    @Size(max = 500)
    String selectedArtwork,

    @NotBlank(message = "Please enter a brief message about your space or enquiry.")
    @Size(max = 5000, message = "Message must be 5000 characters or fewer.")
    String message
) {
}
