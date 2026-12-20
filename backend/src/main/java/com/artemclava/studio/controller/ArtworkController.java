package com.artemclava.studio.controller;

import com.artemclava.studio.dto.ArtworkResponse;
import com.artemclava.studio.dto.PagedArtworksResponse;
import com.artemclava.studio.model.Artwork;
import com.artemclava.studio.repository.ArtworkRepository;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class ArtworkController {

    private static final int DEFAULT_PAGE_SIZE = 24;
    private final ArtworkRepository artworkRepository;

    public ArtworkController(ArtworkRepository artworkRepository) {
        this.artworkRepository = artworkRepository;
    }

    @GetMapping({"/api/artworks", "/api/artworks/"})
    public PagedArtworksResponse listPublishedArtworks(
        @RequestParam(name = "category", required = false) String category,
        @RequestParam(name = "page", defaultValue = "1") int page,
        HttpServletRequest request
    ) {
        int safePage = Math.max(1, page);
        PageRequest pageable = PageRequest.of(safePage - 1, DEFAULT_PAGE_SIZE);
        Page<Artwork> resultPage = (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category.trim()))
            ? artworkRepository.findByPublishedTrueAndCategoryIgnoreCaseOrderByCreatedAtDesc(category.trim(), pageable)
            : artworkRepository.findByPublishedTrueOrderByCreatedAtDesc(pageable);

        List<ArtworkResponse> items = resultPage.getContent().stream()
            .map(a -> toDto(a, request))
            .toList();

        String baseUrl = request.getRequestURL().toString();
        String next = resultPage.hasNext() ? baseUrl + "?page=" + (safePage + 1) : null;
        String prev = resultPage.hasPrevious() ? baseUrl + "?page=" + (safePage - 1) : null;
        return new PagedArtworksResponse(resultPage.getTotalElements(), next, prev, items);
    }

    @GetMapping({"/api/artworks/{id}", "/api/artworks/{id}/"})
    public ArtworkResponse getArtwork(@PathVariable("id") String id, HttpServletRequest request) {
        Artwork artwork = artworkRepository.findById(id)
            .filter(Artwork::isPublished)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Artwork not found."));
        return toDto(artwork, request);
    }

    private static ArtworkResponse toDto(Artwork artwork, HttpServletRequest request) {
        String rawUrl = artwork.getImageUrl() == null ? "" : artwork.getImageUrl();
        String absoluteOrRelative = rawUrl;
        if (rawUrl.startsWith("/")) {
            String scheme = request.getScheme();
            String host = request.getServerName();
            int port = request.getServerPort();
            boolean defaultPort = ("http".equalsIgnoreCase(scheme) && port == 80)
                || ("https".equalsIgnoreCase(scheme) && port == 443);
            String portPart = defaultPort ? "" : ":" + port;
            absoluteOrRelative = scheme + "://" + host + portPart + rawUrl;
        }
        return new ArtworkResponse(
            artwork.getId(),
            artwork.getTitle(),
            artwork.getDescription(),
            artwork.getCategory(),
            absoluteOrRelative,
            artwork.getCreatedAt()
        );
    }
}
