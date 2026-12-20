package com.artemclava.studio.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;

public record ArtworkResponse(
    String id,
    String title,
    String description,
    String category,
    @JsonProperty("image_url") String imageUrl,
    @JsonProperty("created_at") Instant createdAt
) {
}
