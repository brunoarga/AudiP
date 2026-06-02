package com.example.demo.service;

import com.example.demo.model.Movie;
import com.example.demo.model.Room;
import com.example.demo.model.Seat;
import com.example.demo.model.Showtime;
import com.example.demo.repository.SeatRepository;
import com.example.demo.repository.ShowtimeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TicketService {

    private final SeatRepository seatRepository;
    private final ShowtimeRepository showtimeRepository;

    public TicketService(SeatRepository seatRepository, ShowtimeRepository showtimeRepository) {
        this.seatRepository = seatRepository;
        this.showtimeRepository = showtimeRepository;
    }

    public Map<String, Object> getTicketInfo(Long seatId) {
        Seat seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new RuntimeException("Seat not found with id: " + seatId));
        Showtime showtime = showtimeRepository.findById(seat.getShowtimeId())
                .orElseThrow(() -> new RuntimeException("Showtime not found"));
        Movie movie = showtime.getMovie();
        Room room = showtime.getRoom();

        Map<String, Object> info = new HashMap<>();
        info.put("ticketId", seat.getId());
        info.put("seatNumber", seat.getSeatNumber());
        info.put("movieTitle", movie.getTitle());
        info.put("moviePoster", movie.getPosterUrl());
        info.put("roomName", room.getName());
        info.put("showtimeDate", showtime.getStartTime().toString());
        info.put("showtimeEnd", showtime.getEndTime().toString());
        info.put("price", showtime.getPrice());
        info.put("bookedBy", seat.getBookedBy());
        info.put("bookedByCareer", seat.getBookedByCareer());
        info.put("bookedAt", seat.getBookedAt() != null ? seat.getBookedAt().toString() : null);
        info.put("checkedIn", seat.isCheckedIn());
        info.put("checkedInAt", seat.getCheckedInAt() != null ? seat.getCheckedInAt().toString() : null);
        return info;
    }

    public List<Map<String, Object>> getTicketsByUser(String username) {
        List<Seat> seats = seatRepository.findByBookedByOrderByBookedAtDesc(username);
        List<Map<String, Object>> tickets = new ArrayList<>();
        for (Seat seat : seats) {
            if ("OCCUPIED".equals(seat.getStatus())) {
                tickets.add(getTicketInfo(seat.getId()));
            }
        }
        return tickets;
    }

    public Seat checkIn(Long seatId) {
        Seat seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new RuntimeException("Seat not found"));
        if (!"OCCUPIED".equals(seat.getStatus())) {
            throw new RuntimeException("Cannot check in: seat is not occupied");
        }
        seat.setCheckedIn(true);
        seat.setCheckedInAt(LocalDateTime.now());
        return seatRepository.save(seat);
    }
}
