package com.example.demo.controller;

import com.example.demo.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        return ResponseEntity.ok(analyticsService.getOverview());
    }

    @GetMapping("/popular")
    public ResponseEntity<List<Map<String, Object>>> getPopular() {
        return ResponseEntity.ok(analyticsService.getPopularMovies());
    }

    @GetMapping("/activity")
    public ResponseEntity<List<Map<String, Object>>> getActivity() {
        return ResponseEntity.ok(analyticsService.getDailyActivity());
    }

    @PostMapping("/view/{movieId}")
    public ResponseEntity<Void> recordView(@PathVariable Long movieId, @RequestParam(defaultValue = "anonymous") String username) {
        analyticsService.recordView(movieId, username);
        return ResponseEntity.ok().build();
    }
}
