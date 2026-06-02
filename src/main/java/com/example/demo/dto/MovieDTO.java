package com.example.demo.dto;

import java.time.LocalDate;

public class MovieDTO {

    private Long id;
    private String title;
    private String description;
    private Integer durationMinutes;
    private String genre;
    private LocalDate releaseDate;
    private String director;
    private String rating;
    private String posterUrl;
    private String videoUrl;
    private String mediaType;
    private Double price;

    public MovieDTO() {
    }

    public MovieDTO(Long id, String title, String description, Integer durationMinutes, String genre, LocalDate releaseDate, String director, String rating, String posterUrl, String videoUrl, String mediaType, Double price) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.durationMinutes = durationMinutes;
        this.genre = genre;
        this.releaseDate = releaseDate;
        this.director = director;
        this.rating = rating;
        this.posterUrl = posterUrl;
        this.videoUrl = videoUrl;
        this.mediaType = mediaType;
        this.price = price;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre = genre; }
    public LocalDate getReleaseDate() { return releaseDate; }
    public void setReleaseDate(LocalDate releaseDate) { this.releaseDate = releaseDate; }
    public String getDirector() { return director; }
    public void setDirector(String director) { this.director = director; }
    public String getRating() { return rating; }
    public void setRating(String rating) { this.rating = rating; }
    public String getPosterUrl() { return posterUrl; }
    public void setPosterUrl(String posterUrl) { this.posterUrl = posterUrl; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    public String getMediaType() { return mediaType; }
    public void setMediaType(String mediaType) { this.mediaType = mediaType; }
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
}
