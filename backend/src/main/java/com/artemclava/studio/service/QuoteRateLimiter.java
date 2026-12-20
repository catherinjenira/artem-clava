package com.artemclava.studio.service;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class QuoteRateLimiter {

    private static final long WINDOW_MILLIS = 3600_000L;
    private final int maxRequestsPerHour;
    private final Map<String, Deque<Long>> buckets = new ConcurrentHashMap<>();

    public QuoteRateLimiter(@Value("${app.rate-limit.quotes-per-hour:10}") int maxRequestsPerHour) {
        this.maxRequestsPerHour = maxRequestsPerHour;
    }

    public boolean tryConsume(String clientKey) {
        if (maxRequestsPerHour <= 0) {
            return true;
        }
        long now = Instant.now().toEpochMilli();
        Deque<Long> timestamps = buckets.computeIfAbsent(clientKey, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && now - timestamps.peekFirst() >= WINDOW_MILLIS) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= maxRequestsPerHour) {
                return false;
            }
            timestamps.addLast(now);
            return true;
        }
    }
}
