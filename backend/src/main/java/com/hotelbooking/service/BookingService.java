package com.hotelbooking.service;

import com.hotelbooking.dto.BookingRequest;
import com.hotelbooking.dto.BookingResponse;
import com.hotelbooking.entity.Booking;
import com.hotelbooking.entity.Room;
import com.hotelbooking.exception.BookingNotFoundException;
import com.hotelbooking.exception.InvalidBookingException;
import com.hotelbooking.exception.RoomNotAvailableException;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.RoomRepository;
import com.hotelbooking.util.BookingReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class BookingService {

    private static final String STATUS_CONFIRMED = "CONFIRMED";
    private static final String STATUS_CANCELLED = "CANCELLED";

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;

    @Transactional
    public BookingResponse createBooking(BookingRequest request) {
        validateBookingDates(request.getCheckIn(), request.getCheckOut());

        Room room = roomRepository.findByIdWithLock(request.getRoomId())
                .orElseThrow(() -> new InvalidBookingException("Room not found with id: " + request.getRoomId()));

        long overlapping = bookingRepository.countOverlappingBookings(
                room.getId(), request.getCheckIn(), request.getCheckOut());
        long available = room.getTotalRooms() - overlapping;

        if (available <= 0) {
            throw new RoomNotAvailableException("No rooms available for the selected dates");
        }

        long nights = ChronoUnit.DAYS.between(request.getCheckIn(), request.getCheckOut());
        BigDecimal pricePerNight = room.getPricePerNight();
        BigDecimal totalAmount = pricePerNight.multiply(BigDecimal.valueOf(nights));

        String reference = generateUniqueReference();

        Booking booking = Booking.builder()
                .bookingReference(reference)
                .room(room)
                .guestName(request.getGuestName().trim())
                .guestEmail(request.getGuestEmail().trim())
                .checkIn(request.getCheckIn())
                .checkOut(request.getCheckOut())
                .pricePerNightSnapshot(pricePerNight)
                .totalAmount(totalAmount)
                .status(STATUS_CONFIRMED)
                .build();

        Booking saved = bookingRepository.save(booking);
        return mapToBookingResponse(saved, nights);
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingByReference(String reference, String email) {
        Booking booking = bookingRepository.findByBookingReferenceAndGuestEmail(reference, email)
                .orElseThrow(() -> new BookingNotFoundException(
                        "Booking not found with reference: " + reference + " and email: " + email));

        long nights = ChronoUnit.DAYS.between(booking.getCheckIn(), booking.getCheckOut());
        return mapToBookingResponse(booking, nights);
    }

    @Transactional
    public BookingResponse cancelBooking(String reference, String email) {
        Booking booking = bookingRepository.findByBookingReferenceAndGuestEmail(reference, email)
                .orElseThrow(() -> new BookingNotFoundException(
                        "Booking not found with reference: " + reference + " and email: " + email));

        if (STATUS_CANCELLED.equalsIgnoreCase(booking.getStatus())) {
            throw new InvalidBookingException("Booking already cancelled");
        }

        booking.setStatus(STATUS_CANCELLED);
        Booking updated = bookingRepository.save(booking);
        long nights = ChronoUnit.DAYS.between(updated.getCheckIn(), updated.getCheckOut());
        return mapToBookingResponse(updated, nights);
    }

    private void validateBookingDates(LocalDate checkIn, LocalDate checkOut) {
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

    private String generateUniqueReference() {
        String reference = BookingReferenceGenerator.generate();
        while (bookingRepository.findByBookingReference(reference).isPresent()) {
            reference = BookingReferenceGenerator.generate();
        }
        return reference;
    }

    private BookingResponse mapToBookingResponse(Booking booking, long nights) {
        return BookingResponse.builder()
                .id(booking.getId())
                .bookingReference(booking.getBookingReference())
                .hotelName(booking.getRoom().getHotel().getName())
                .roomType(booking.getRoom().getRoomType())
                .guestName(booking.getGuestName())
                .guestEmail(booking.getGuestEmail())
                .checkIn(booking.getCheckIn())
                .checkOut(booking.getCheckOut())
                .pricePerNight(booking.getPricePerNightSnapshot())
                .totalAmount(booking.getTotalAmount())
                .numberOfNights(nights)
                .status(booking.getStatus())
                .createdAt(booking.getCreatedAt())
                .build();
    }
}
