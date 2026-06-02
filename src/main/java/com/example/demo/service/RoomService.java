package com.example.demo.service;

import com.example.demo.model.Room;
import com.example.demo.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public List<Room> getAll() {
        return roomRepository.findAll();
    }

    public Room getById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found"));
    }

    public Room create(String name, int capacity, String description) {
        if (roomRepository.existsByName(name)) {
            throw new RuntimeException("Room already exists: " + name);
        }
        return roomRepository.save(new Room(name, capacity, description));
    }

    public Room update(Long id, String name, int capacity, String description) {
        Room room = getById(id);
        if (!room.getName().equals(name) && roomRepository.existsByName(name)) {
            throw new RuntimeException("Room already exists: " + name);
        }
        room.setName(name);
        room.setCapacity(capacity);
        room.setDescription(description);
        return roomRepository.save(room);
    }

    public void delete(Long id) {
        roomRepository.deleteById(id);
    }
}
