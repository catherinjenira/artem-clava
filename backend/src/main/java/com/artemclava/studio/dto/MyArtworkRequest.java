package com.artemclava.studio.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MyArtworkRequest(
    @NotBlank(message = "Artwork title is required.")
    @Size(max = 180)
    String title,

    @NotBlank(message = "Artwork image data is required.")
    @JsonProperty("image_data_url")
    String imageDataUrl
) {
}
