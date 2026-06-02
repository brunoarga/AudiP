package com.example.demo.service;

import com.example.demo.model.Movie;
import com.example.demo.model.View;
import com.example.demo.repository.MovieRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.ViewRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final ViewRepository viewRepository;
    private final MovieRepository movieRepository;
    private final UserRepository userRepository;

    public AnalyticsService(ViewRepository viewRepository, MovieRepository movieRepository, UserRepository userRepository) {
        this.viewRepository = viewRepository;
        this.movieRepository = movieRepository;
        this.userRepository = userRepository;
    }

    public Map<String, Object> getOverview() {
        long totalUsers = userRepository.count();
        long totalMovies = movieRepository.count();
        long totalViews = viewRepository.count();
        long viewsToday = viewRepository.countByViewedAtAfter(LocalDateTime.now().minusDays(1));
        long activeUsers = viewRepository.countDistinctUsersSince(LocalDateTime.now().minusDays(7));

        Map<String, Object> overview = new LinkedHashMap<>();
        overview.put("totalUsers", totalUsers);
        overview.put("totalMovies", totalMovies);
        overview.put("totalViews", totalViews);
        overview.put("viewsToday", viewsToday);
        overview.put("activeUsersLast7Days", activeUsers);
        return overview;
    }

    public List<Map<String, Object>> getPopularMovies() {
        List<Object[]> rows = viewRepository.findPopularMovies();
        return rows.stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", row[0]);
            m.put("title", row[1]);
            m.put("views", row[2]);
            return m;
        }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getDailyActivity() {
        List<Object[]> rows = viewRepository.getDailyActivity(LocalDateTime.now().minusDays(30));
        return rows.stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("date", row[0] != null ? row[0].toString() : null);
            m.put("users", row[1]);
            return m;
        }).collect(Collectors.toList());
    }

    public void recordView(Long movieId, String username) {
        Movie movie = movieRepository.findById(movieId)
                .orElseThrow(() -> new RuntimeException("Movie not found"));
        viewRepository.save(new View(movie, username));
    }
}
