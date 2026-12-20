package com.artemclava.studio.config;

import com.artemclava.studio.model.Artwork;
import com.artemclava.studio.repository.ArtworkRepository;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    CommandLineRunner seedArtworks(ArtworkRepository artworkRepository) {
        return args -> {
            try {
                if (artworkRepository.count() > 0) {
                    return;
                }
                Instant now = Instant.now();
                artworkRepository.saveAll(List.of(
                    artwork(
                        "Terracotta & Sage Living Mural",
                        "Warm terracotta, ochre, and sage organic shapes layered with hand-drawn monoline botanical leaves for contemporary homes.",
                        "Wall Murals",
                        "/images/design 8.jpg",
                        now
                    ),
                    artwork(
                        "Sacred Tree & Lotus Triptych",
                        "Three-panel moulded architectural sanctuary framing pink lotus alcoves alongside a golden Tree of Life crowned with a sacred Om crest.",
                        "Interior Design",
                        "/images/design 4.webp",
                        now
                    ),
                    artwork(
                        "Sculpted Sun & Monstera Relief",
                        "Framed tactile plaster bas-relief uniting carved concentric terracotta sunlight with dimensional olive monstera and palm blades.",
                        "Sculptures",
                        "/images/design 3.webp",
                        now
                    ),
                    artwork(
                        "3D Running Horses Bas-Relief",
                        "Sculptural wall architecture featuring seven carved horses beneath an alpine ridge under warm grazing spotlights.",
                        "Sculptures",
                        "/images/3d horse art.webp",
                        now
                    ),
                    artwork(
                        "Artisan Coffee Bar Mural",
                        "Bespoke cafe feature wall blending whimsical hand-illustrated barista art and espresso lettering inside ribbed timber seating.",
                        "Commercial",
                        "/images/design 1.webp",
                        now
                    ),
                    artwork(
                        "Chromatic Muse Stretched Canvas",
                        "Oversized hand-painted contemporary portrait canvas tailored to anchor quiet architectural galleries and living spaces.",
                        "Custom Paintings",
                        "/images/design 7.jpg",
                        now
                    )
                ));
                log.info("Seeded default Artem Clava artworks into H2 table 'artworks'.");
            } catch (Exception ex) {
                log.warn("Could not seed artworks into H2 database: {}", ex.getMessage());
            }
        };
    }

    private static Artwork artwork(String title, String description, String category, String imageUrl, Instant now) {
        Artwork a = new Artwork();
        a.setTitle(title);
        a.setDescription(description);
        a.setCategory(category);
        a.setImageUrl(imageUrl);
        a.setPublished(true);
        a.setCreatedAt(now);
        a.setUpdatedAt(now);
        return a;
    }
}
