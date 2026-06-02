package com.example.demo.repository;

import com.example.demo.model.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {
    List<Seat> findByShowtimeIdOrderBySeatNumber(Long showtimeId);
    long countByShowtimeIdAndStatus(Long showtimeId, String status);
    boolean existsByShowtimeIdAndSeatNumber(Long showtimeId, int seatNumber);
    List<Seat> findByBookedByOrderByBookedAtDesc(String bookedBy);
}
