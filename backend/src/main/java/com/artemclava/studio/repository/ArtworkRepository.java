package com.artemclava.studio.repository;

import com.artemclava.studio.model.Artwork;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArtworkRepository extends JpaRepository<Artwork, String> {
    Page<Artwork> findByPublishedTrueOrderByCreatedAtDesc(Pageable pageable);
    Page<Artwork> findByPublishedTrueAndCategoryIgnoreCaseOrderByCreatedAtDesc(String category, Pageable pageable);
}
