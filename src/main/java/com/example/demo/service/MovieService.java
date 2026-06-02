package com.example.demo.service;

import com.example.demo.dto.MovieDTO;
import com.example.demo.model.Movie;
import com.example.demo.repository.MovieRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MovieService {

    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<MovieDTO> getAllMovies() {
        return movieRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<MovieDTO> searchMovies(String query) {
        return movieRepository.findByTitleContainingIgnoreCase(query).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public MovieDTO getMovieById(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Movie not found with id: " + id));
        return convertToDTO(movie);
    }

    public MovieDTO createMovie(MovieDTO movieDTO) {
        Movie movie = convertToEntity(movieDTO);
        Movie savedMovie = movieRepository.save(movie);
        return convertToDTO(savedMovie);
    }

    public MovieDTO updateMovie(Long id, MovieDTO movieDTO) {
        Movie existingMovie = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Movie not found with id: " + id));

        existingMovie.setTitle(movieDTO.getTitle());
        existingMovie.setDescription(movieDTO.getDescription());
        existingMovie.setDurationMinutes(movieDTO.getDurationMinutes());
        existingMovie.setGenre(movieDTO.getGenre());
        existingMovie.setReleaseDate(movieDTO.getReleaseDate());
        existingMovie.setDirector(movieDTO.getDirector());
        existingMovie.setRating(movieDTO.getRating());
        existingMovie.setPosterUrl(movieDTO.getPosterUrl());
        existingMovie.setVideoUrl(movieDTO.getVideoUrl());
        existingMovie.setMediaType(movieDTO.getMediaType());
        existingMovie.setPrice(movieDTO.getPrice());

        Movie updatedMovie = movieRepository.save(existingMovie);
        return convertToDTO(updatedMovie);
    }

    public void deleteMovie(Long id) {
        if (!movieRepository.existsById(id)) {
            throw new RuntimeException("Movie not found with id: " + id);
        }
        movieRepository.deleteById(id);
    }

    private MovieDTO convertToDTO(Movie movie) {
        return new MovieDTO(
                movie.getId(),
                movie.getTitle(),
                movie.getDescription(),
                movie.getDurationMinutes(),
                movie.getGenre(),
                movie.getReleaseDate(),
                movie.getDirector(),
                movie.getRating(),
                movie.getPosterUrl(),
                movie.getVideoUrl(),
                movie.getMediaType(),
                movie.getPrice()
        );
    }

    private Movie convertToEntity(MovieDTO movieDTO) {
        Movie movie = new Movie();
        movie.setTitle(movieDTO.getTitle());
        movie.setDescription(movieDTO.getDescription());
        movie.setDurationMinutes(movieDTO.getDurationMinutes());
        movie.setGenre(movieDTO.getGenre());
        movie.setReleaseDate(movieDTO.getReleaseDate());
        movie.setDirector(movieDTO.getDirector());
        movie.setRating(movieDTO.getRating());
        movie.setPosterUrl(movieDTO.getPosterUrl());
        movie.setVideoUrl(movieDTO.getVideoUrl());
        movie.setMediaType(movieDTO.getMediaType());
        movie.setPrice(movieDTO.getPrice());
        return movie;
    }
}
