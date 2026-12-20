package com.artemclava.studio.controller;

import com.artemclava.studio.dto.MyArtworkRequest;
import com.artemclava.studio.dto.MyArtworkResponse;
import com.artemclava.studio.model.MyArtwork;
import com.artemclava.studio.repository.MyArtworkRepository;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class MyArtworkController {

    private static final int MAX_DATA_URL_LENGTH = 7_500_000;
    private final MyArtworkRepository myArtworkRepository;

    public MyArtworkController(MyArtworkRepository myArtworkRepository) {
        this.myArtworkRepository = myArtworkRepository;
    }

    @GetMapping({"/api/my-artworks", "/api/my-artworks/"})
    public List<MyArtworkResponse> listMyArtworks() {
        return myArtworkRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(MyArtworkController::toDto)
            .toList();
    }

    @PostMapping({"/api/my-artworks", "/api/my-artworks/"})
    public ResponseEntity<MyArtworkResponse> saveMyArtwork(@Valid @RequestBody MyArtworkRequest request) {
        String dataUrl = request.imageDataUrl().trim();
        if (!dataUrl.startsWith("data:image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid image data URI.");
        }
        if (dataUrl.length() > MAX_DATA_URL_LENGTH) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Artwork exceeds maximum allowed size.");
        }

        MyArtwork doc = new MyArtwork();
        doc.setTitle(request.title().trim());
        doc.setCategory("My Artwork");
        doc.setImageDataUrl(dataUrl);
        doc.setCreatedAt(Instant.now());

        MyArtwork saved = myArtworkRepository.save(doc);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    @DeleteMapping({"/api/my-artworks/{id}", "/api/my-artworks/{id}/"})
    public ResponseEntity<Void> deleteMyArtwork(@PathVariable("id") String id) {
        if (!myArtworkRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Artwork not found.");
        }
        myArtworkRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private static MyArtworkResponse toDto(MyArtwork doc) {
        return new MyArtworkResponse(
            doc.getId(),
            doc.getTitle(),
            doc.getCategory(),
            doc.getImageDataUrl(),
            doc.getCreatedAt()
        );
    }
}
