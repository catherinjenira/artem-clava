package com.artemclava.studio.repository;

import com.artemclava.studio.model.QuoteRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuoteRequestRepository extends JpaRepository<QuoteRequest, String> {
}
