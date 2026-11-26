package com.hotelbooking.service;

import com.hotelbooking.dto.HotelDto;
import com.hotelbooking.dto.HotelSearchRequest;
import com.hotelbooking.dto.RoomAvailabilityDto;
import com.hotelbooking.entity.Hotel;
import com.hotelbooking.entity.Room;
import com.hotelbooking.exception.HotelNotFoundException;
import com.hotelbooking.exception.InvalidBookingException;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.HotelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class HotelService {

    private final HotelRepository hotelRepository;
    private final BookingRepository bookingRepository;

    public List<HotelDto> getAllHotels() {
        LocalDate defaultCheckIn = LocalDate.now().plusDays(1);
        LocalDate defaultCheckOut = LocalDate.now().plusDays(2);
        return hotelRepository.findAll().stream()
                .map(hotel -> mapToHotelDto(hotel, defaultCheckIn, defaultCheckOut))
                .collect(Collectors.toList());
    }

    public List<HotelDto> searchHotels(HotelSearchRequest request) {
        LocalDate checkIn = request.getCheckIn() != null ? request.getCheckIn() : LocalDate.now().plusDays(1);
        LocalDate checkOut = request.getCheckOut() != null ? request.getCheckOut() : checkIn.plusDays(1);

        if (request.getCheckIn() != null && request.getCheckOut() != null) {
            validateDates(checkIn, checkOut);
        }

        List<Hotel> hotels;
        if (request.getLocation() != null && !request.getLocation().trim().isEmpty()) {
            hotels = hotelRepository.findByLocationContainingIgnoreCase(request.getLocation().trim());
        } else {
            hotels = hotelRepository.findAll();
        }

        return hotels.stream()
                .map(hotel -> mapToHotelDto(hotel, checkIn, checkOut))
                .collect(Collectors.toList());
    }

    public HotelDto getHotelById(Long id) {
        Hotel hotel = hotelRepository.findById(id)
                .orElseThrow(() -> new HotelNotFoundException("Hotel not found with id: " + id));
        LocalDate defaultCheckIn = LocalDate.now().plusDays(1);
        LocalDate defaultCheckOut = LocalDate.now().plusDays(2);
        return mapToHotelDto(hotel, defaultCheckIn, defaultCheckOut);
    }

    public RoomAvailabilityDto getRoomAvailability(Long hotelId, LocalDate checkIn, LocalDate checkOut) {
        validateDates(checkIn, checkOut);

        Hotel hotel = hotelRepository.findById(hotelId)
                .orElseThrow(() -> new HotelNotFoundException("Hotel not found with id: " + hotelId));

        Room room = getPrimaryRoom(hotel);
        int available = computeAvailableRooms(room, checkIn, checkOut);
        long nights = ChronoUnit.DAYS.between(checkIn, checkOut);
        BigDecimal estimatedTotal = room.getPricePerNight().multiply(BigDecimal.valueOf(nights));

        return RoomAvailabilityDto.builder()
                .roomId(room.getId())
                .roomType(room.getRoomType())
                .pricePerNight(room.getPricePerNight())
                .totalRooms(room.getTotalRooms())
                .availableRooms(available)
                .checkIn(checkIn)
                .checkOut(checkOut)
                .numberOfNights(nights)
                .estimatedTotal(estimatedTotal)
                .build();
    }

    public List<HotelDto> getAlternativeHotels(Long hotelId, LocalDate checkIn, LocalDate checkOut) {
        Hotel currentHotel = hotelRepository.findById(hotelId)
                .orElseThrow(() -> new HotelNotFoundException("Hotel not found with id: " + hotelId));

        validateDates(checkIn, checkOut);

        // Find all other hotels with rooms available on these exact same dates
        return hotelRepository.findAll().stream()
                .filter(h -> !h.getId().equals(hotelId))
                .map(h -> mapToHotelDto(h, checkIn, checkOut))
                .filter(dto -> dto.getAvailableRooms() > 0)
                .collect(Collectors.toList());
    }

    private void validateDates(LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null) {
            throw new InvalidBookingException("Check-in and check-out dates are required");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new InvalidBookingException("Check-in date cannot be in the past");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new InvalidBookingException("Check-out date must be after check-in date");
        }
    }

    private Room getPrimaryRoom(Hotel hotel) {
        if (hotel.getRooms() == null || hotel.getRooms().isEmpty()) {
            throw new HotelNotFoundException("No rooms configured for hotel: " + hotel.getName());
        }
        return hotel.getRooms().get(0);
    }

    private int computeAvailableRooms(Room room, LocalDate checkIn, LocalDate checkOut) {
        long overlapping = bookingRepository.countOverlappingBookings(room.getId(), checkIn, checkOut);
        return (int) Math.max(0L, room.getTotalRooms() - overlapping);
    }

    private HotelDto mapToHotelDto(Hotel hotel, LocalDate checkIn, LocalDate checkOut) {
        Room room = (hotel.getRooms() != null && !hotel.getRooms().isEmpty())
                ? hotel.getRooms().get(0)
                : null;

        List<String> amenitiesList = (hotel.getAmenities() != null && !hotel.getAmenities().isBlank())
                ? Arrays.stream(hotel.getAmenities().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .collect(Collectors.toList())
                : Collections.emptyList();

        return HotelDto.builder()
                .id(hotel.getId())
                .name(hotel.getName())
                .location(hotel.getLocation())
                .description(hotel.getDescription())
                .amenities(amenitiesList)
                .imageUrl(hotel.getImageUrl())
                .roomId(room != null ? room.getId() : null)
                .roomType(room != null ? room.getRoomType() : null)
                .pricePerNight(room != null ? room.getPricePerNight() : null)
                .totalRooms(room != null ? room.getTotalRooms() : 0)
                .availableRooms(room != null ? computeAvailableRooms(room, checkIn, checkOut) : 0)
                .createdAt(hotel.getCreatedAt())
                .build();
    }
}
