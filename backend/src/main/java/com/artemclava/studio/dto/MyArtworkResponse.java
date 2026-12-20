package com.artemclava.studio.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;

public record MyArtworkResponse(
    String id,
    String title,
    String category,
    @JsonProperty("image_data_url") String imageDataUrl,
    @JsonProperty("created_at") Instant createdAt
) {
}
