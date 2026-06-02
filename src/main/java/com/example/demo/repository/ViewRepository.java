package com.example.demo.repository;

import com.example.demo.model.View;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ViewRepository extends JpaRepository<View, Long> {

    long countByViewedAtAfter(LocalDateTime since);

    @Query("SELECT v.movie.id, v.movie.title, COUNT(v) as cnt FROM View v GROUP BY v.movie.id, v.movie.title ORDER BY cnt DESC")
    List<Object[]> findPopularMovies();

    @Query("SELECT COUNT(DISTINCT v.username) FROM View v WHERE v.viewedAt > :since")
    long countDistinctUsersSince(LocalDateTime since);

    @Query("SELECT FUNCTION('DATE', v.viewedAt), COUNT(DISTINCT v.username) FROM View v WHERE v.viewedAt > :since GROUP BY FUNCTION('DATE', v.viewedAt) ORDER BY FUNCTION('DATE', v.viewedAt)")
    List<Object[]> getDailyActivity(LocalDateTime since);
}
