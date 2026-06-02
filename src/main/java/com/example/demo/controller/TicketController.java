package com.example.demo.controller;

import com.example.demo.model.Seat;
import com.example.demo.service.TicketService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getMyTickets(Authentication auth) {
        return ResponseEntity.ok(ticketService.getTicketsByUser(auth.getName()));
    }

    @GetMapping("/{seatId}")
    public ResponseEntity<Map<String, Object>> getTicket(@PathVariable Long seatId) {
        return ResponseEntity.ok(ticketService.getTicketInfo(seatId));
    }

    @PutMapping("/{seatId}/checkin")
    public ResponseEntity<Seat> checkIn(@PathVariable Long seatId) {
        return ResponseEntity.ok(ticketService.checkIn(seatId));
    }
}
