package com.autocare.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory sliding-window rate limiter protecting login and public booking endpoints.
 */
@Service
public class RateLimitService {

    private final int loginMaxAttempts;
    private final long loginWindowMillis;
    private final int publicMaxRequests;
    private final long publicWindowMillis;

    private final Map<String, Deque<Long>> buckets = new ConcurrentHashMap<>();

    public RateLimitService(
            @Value("${autocare.rate-limit.login-max-attempts:5}") int loginMaxAttempts,
            @Value("${autocare.rate-limit.login-window-seconds:60}") long loginWindowSeconds,
            @Value("${autocare.rate-limit.public-max-requests:60}") int publicMaxRequests,
            @Value("${autocare.rate-limit.public-window-seconds:60}") long publicWindowSeconds
    ) {
        this.loginMaxAttempts = loginMaxAttempts;
        this.loginWindowMillis = loginWindowSeconds * 1000L;
        this.publicMaxRequests = publicMaxRequests;
        this.publicWindowMillis = publicWindowSeconds * 1000L;
    }

    public boolean allowLoginAttempt(String clientKey) {
        return allow("LOGIN:" + clientKey, loginMaxAttempts, loginWindowMillis);
    }

    public boolean allowPublicRequest(String clientKey) {
        return allow("PUBLIC:" + clientKey, publicMaxRequests, publicWindowMillis);
    }

    public void resetLoginAttempts(String clientKey) {
        buckets.remove("LOGIN:" + clientKey);
    }

    private boolean allow(String key, int maxRequests, long windowMillis) {
        long now = System.currentTimeMillis();
        Deque<Long> timestamps = buckets.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            long cutoff = now - windowMillis;
            while (!timestamps.isEmpty() && timestamps.peekFirst() <= cutoff) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= maxRequests) {
                return false;
            }
            timestamps.addLast(now);
            return true;
        }
    }
}
