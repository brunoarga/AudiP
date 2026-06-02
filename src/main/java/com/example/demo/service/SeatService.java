package com.example.demo.service;

import com.example.demo.model.Room;
import com.example.demo.model.Seat;
import com.example.demo.model.Showtime;
import com.example.demo.repository.RoomRepository;
import com.example.demo.repository.SeatRepository;
import com.example.demo.repository.ShowtimeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SeatService {

    private final SeatRepository seatRepository;
    private final ShowtimeRepository showtimeRepository;
    private final RoomRepository roomRepository;

    public SeatService(SeatRepository seatRepository,
                       ShowtimeRepository showtimeRepository,
                       RoomRepository roomRepository) {
        this.seatRepository = seatRepository;
        this.showtimeRepository = showtimeRepository;
        this.roomRepository = roomRepository;
    }

    public List<Seat> getSeatsByShowtime(Long showtimeId) {
        List<Seat> seats = seatRepository.findByShowtimeIdOrderBySeatNumber(showtimeId);
        if (seats.isEmpty()) {
            initializeSeats(showtimeId);
            seats = seatRepository.findByShowtimeIdOrderBySeatNumber(showtimeId);
        }
        return seats;
    }

    public Seat toggleSeat(Long seatId) {
        Seat seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new RuntimeException("Seat not found"));
        if ("AVAILABLE".equals(seat.getStatus())) {
            seat.setStatus("OCCUPIED");
            seat.setBookedAt(LocalDateTime.now());
        } else {
            seat.setStatus("AVAILABLE");
            seat.setBookedBy(null);
            seat.setBookedAt(null);
        }
        return seatRepository.save(seat);
    }

    public Seat bookSeat(Long seatId, String username, String career) {
        Seat seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new RuntimeException("Seat not found"));
        if (!"AVAILABLE".equals(seat.getStatus())) {
            throw new RuntimeException("Seat is already occupied");
        }
        seat.setStatus("OCCUPIED");
        seat.setBookedBy(username);
        seat.setBookedByCareer(career);
        seat.setBookedAt(LocalDateTime.now());
        return seatRepository.save(seat);
    }

    public Seat releaseSeat(Long seatId) {
        Seat seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new RuntimeException("Seat not found"));
        seat.setStatus("AVAILABLE");
        seat.setBookedBy(null);
        seat.setBookedByCareer(null);
        seat.setBookedAt(null);
        return seatRepository.save(seat);
    }

    public Map<String, Object> getStats(Long showtimeId) {
        long occupied = seatRepository.countByShowtimeIdAndStatus(showtimeId, "OCCUPIED");
        long available = seatRepository.countByShowtimeIdAndStatus(showtimeId, "AVAILABLE");
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", occupied + available);
        stats.put("occupied", occupied);
        stats.put("available", available);
        return stats;
    }

    private void initializeSeats(Long showtimeId) {
        Showtime showtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new RuntimeException("Showtime not found with id: " + showtimeId));
        Room room = showtime.getRoom();
        int capacity = room.getCapacity();
        for (int i = 1; i <= capacity; i++) {
            seatRepository.save(new Seat(showtimeId, i));
        }
    }
}
