package com.example.demo.controller;

import com.example.demo.model.Seat;
import com.example.demo.service.SeatService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/seats")
public class SeatController {

    private final SeatService seatService;

    public SeatController(SeatService seatService) {
        this.seatService = seatService;
    }

    @GetMapping("/{showtimeId}")
    public ResponseEntity<List<Seat>> getSeats(@PathVariable Long showtimeId) {
        return ResponseEntity.ok(seatService.getSeatsByShowtime(showtimeId));
    }

    @GetMapping("/{showtimeId}/stats")
    public ResponseEntity<Map<String, Object>> getStats(@PathVariable Long showtimeId) {
        return ResponseEntity.ok(seatService.getStats(showtimeId));
    }

    @PutMapping("/{seatId}/toggle")
    public ResponseEntity<Seat> toggleSeat(@PathVariable Long seatId) {
        return ResponseEntity.ok(seatService.toggleSeat(seatId));
    }

    @PutMapping("/{seatId}/book")
    public ResponseEntity<Seat> bookSeat(@PathVariable Long seatId, @RequestBody Map<String, String> body, Authentication auth) {
        String username = auth.getName();
        String career = body.getOrDefault("career", "");
        return ResponseEntity.ok(seatService.bookSeat(seatId, username, career));
    }

    @PutMapping("/{seatId}/release")
    public ResponseEntity<Seat> releaseSeat(@PathVariable Long seatId) {
        return ResponseEntity.ok(seatService.releaseSeat(seatId));
    }
}
