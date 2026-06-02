package com.example.demo.service;

import com.example.demo.model.Genre;
import com.example.demo.repository.GenreRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GenreService {

    private final GenreRepository genreRepository;

    public GenreService(GenreRepository genreRepository) {
        this.genreRepository = genreRepository;
    }

    public List<Genre> getAll() {
        return genreRepository.findAll();
    }

    public Genre getById(Long id) {
        return genreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Genre not found"));
    }

    public Genre create(String name, String description) {
        if (genreRepository.existsByName(name)) {
            throw new RuntimeException("Genre already exists: " + name);
        }
        return genreRepository.save(new Genre(name, description));
    }

    public Genre update(Long id, String name, String description) {
        Genre genre = getById(id);
        if (!genre.getName().equals(name) && genreRepository.existsByName(name)) {
            throw new RuntimeException("Genre already exists: " + name);
        }
        genre.setName(name);
        genre.setDescription(description);
        return genreRepository.save(genre);
    }

    public void delete(Long id) {
        genreRepository.deleteById(id);
    }
}
