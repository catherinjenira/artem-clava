package com.artemclava.studio.repository;

import com.artemclava.studio.model.MyArtwork;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MyArtworkRepository extends JpaRepository<MyArtwork, String> {
    List<MyArtwork> findAllByOrderByCreatedAtDesc();
}
