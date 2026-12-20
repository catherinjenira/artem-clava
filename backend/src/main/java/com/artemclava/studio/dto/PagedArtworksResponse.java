package com.artemclava.studio.dto;

import java.util.List;

public record PagedArtworksResponse(
    long count,
    String next,
    String previous,
    List<ArtworkResponse> results
) {
}
