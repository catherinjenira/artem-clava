package com.artemclava.studio.controller;

import com.artemclava.studio.dto.QuoteSubmissionRequest;
import com.artemclava.studio.dto.QuoteSubmissionResponse;
import com.artemclava.studio.service.QuoteRateLimiter;
import com.artemclava.studio.service.QuoteService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class QuoteController {

    private final QuoteService quoteService;
    private final QuoteRateLimiter rateLimiter;

    public QuoteController(QuoteService quoteService, QuoteRateLimiter rateLimiter) {
        this.quoteService = quoteService;
        this.rateLimiter = rateLimiter;
    }

    public static class RateLimitExceededException extends RuntimeException {
        public RateLimitExceededException(String message) {
            super(message);
        }
    }

    @PostMapping({"/api/quotes", "/api/quotes/"})
    public ResponseEntity<QuoteSubmissionResponse> createQuote(
        @Valid @RequestBody QuoteSubmissionRequest request,
        HttpServletRequest httpRequest
    ) {
        String clientIp = resolveClientIp(httpRequest);
        if (!rateLimiter.tryConsume(clientIp)) {
            throw new RateLimitExceededException("Too many quote submissions. Please wait and try again later.");
        }
        QuoteSubmissionResponse response = quoteService.createQuote(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    private static String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        String remote = request.getRemoteAddr();
        return (remote == null || remote.isBlank()) ? "unknown" : remote;
    }
}
