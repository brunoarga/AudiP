package com.example.demo.controller;

import com.example.demo.dto.ShowtimeDTO;
import com.example.demo.service.ShowtimeService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/showtimes")
public class ShowtimeController {

    private final ShowtimeService showtimeService;

    public ShowtimeController(ShowtimeService showtimeService) {
        this.showtimeService = showtimeService;
    }

    @GetMapping
    public ResponseEntity<List<ShowtimeDTO>> getAll(
            @RequestParam(required = false) Long movieId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        if (movieId != null) {
            return ResponseEntity.ok(showtimeService.getByMovie(movieId));
        }
        if (date != null) {
            return ResponseEntity.ok(showtimeService.getByDate(date));
        }
        return ResponseEntity.ok(showtimeService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShowtimeDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(showtimeService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ShowtimeDTO> create(@RequestBody ShowtimeDTO dto) {
        return ResponseEntity.ok(showtimeService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ShowtimeDTO> update(@PathVariable Long id, @RequestBody ShowtimeDTO dto) {
        return ResponseEntity.ok(showtimeService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        showtimeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
