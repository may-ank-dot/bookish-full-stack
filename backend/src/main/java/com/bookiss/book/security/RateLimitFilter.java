package com.bookiss.book.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.NonNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {
    private final Map<String, Bucket> authBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> uploadBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> generalBuckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI();
        // Skip rate limiting for static assets or OPTIONS preflight requersts
        if ("OPTIONS".equals(request.getMethod())
                || path.startsWith("/uploads")
                || path.startsWith("/actuator/health")
        ) {
            filterChain.doFilter(request, response);
            return;
        }
        String clientIp = extractClientIp(request);
        Bucket bucket;
        if (path.startsWith("/api/auth")) {
            bucket = authBuckets.computeIfAbsent(clientIp, k -> createBucket(10, Duration.ofMinutes(1)));
        } else if (path.equals("/api/books/upload-image")) {
            bucket = uploadBuckets.computeIfAbsent(clientIp, k -> createBucket(15, Duration.ofHours(1)));
        } else {
            bucket = generalBuckets.computeIfAbsent(clientIp, k -> createBucket(100, Duration.ofMinutes(1)));
        }

        if (bucket.tryConsume(1)) {
            filterChain.doFilter(request, response);
        } else {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write("{\"error\":\"Too Many Requests. Please try again later\"}");

        }
    }

    private Bucket createBucket(int capacity, Duration refillDuration) {
        Bandwidth limit = Bandwidth
                .builder()
                .capacity(capacity)
                .refillGreedy(capacity,refillDuration)
                .build();

        return Bucket.builder().addLimit(limit).build();
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if(forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0];
        }
        return request.getRemoteAddr();
    }
}
