package com.hotelbooking.service;

import com.hotelbooking.dto.BookingRequest;
import com.hotelbooking.dto.BookingResponse;
import com.hotelbooking.entity.Booking;
import com.hotelbooking.entity.Hotel;
import com.hotelbooking.entity.Room;
import com.hotelbooking.exception.InvalidBookingException;
import com.hotelbooking.exception.RoomNotAvailableException;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.RoomRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private RoomRepository roomRepository;

    @InjectMocks
    private BookingService bookingService;

    private Hotel sampleHotel;
    private Room sampleRoom;

    @BeforeEach
    void setUp() {
        sampleHotel = Hotel.builder()
                .id(1L)
                .name("The Taj Mahal Palace")
                .location("Mumbai")
                .build();

        sampleRoom = Room.builder()
                .id(1L)
                .hotel(sampleHotel)
                .roomType("Deluxe Sea View")
                .pricePerNight(new BigDecimal("15000.00"))
                .totalRooms(5)
                .build();
    }

    @Test
    void testCreateBooking_success() {
        LocalDate checkIn = LocalDate.now().plusDays(1);
        LocalDate checkOut = LocalDate.now().plusDays(4);
        BookingRequest request = BookingRequest.builder()
                .roomId(1L)
                .guestName("Aarav Sharma")
                .guestEmail("aarav@example.com")
                .checkIn(checkIn)
                .checkOut(checkOut)
                .build();

        when(roomRepository.findByIdWithLock(1L)).thenReturn(Optional.of(sampleRoom));
        when(bookingRepository.countOverlappingBookings(1L, checkIn, checkOut)).thenReturn(2L);
        when(bookingRepository.findByBookingReference(anyString())).thenReturn(Optional.empty());
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking b = invocation.getArgument(0);
            b.setId(10L);
            return b;
        });

        BookingResponse response = bookingService.createBooking(request);

        assertNotNull(response);
        assertEquals("CONFIRMED", response.getStatus());
        assertEquals(3L, response.getNumberOfNights());
        assertEquals(new BigDecimal("45000.00"), response.getTotalAmount());
        assertEquals("The Taj Mahal Palace", response.getHotelName());
        assertTrue(response.getBookingReference().startsWith("HB"));
    }

    @Test
    void testCreateBooking_checkInInPast_throwsException() {
        BookingRequest request = BookingRequest.builder()
                .roomId(1L)
                .guestName("Aarav Sharma")
                .guestEmail("aarav@example.com")
                .checkIn(LocalDate.now().minusDays(1))
                .checkOut(LocalDate.now().plusDays(2))
                .build();

        assertThrows(InvalidBookingException.class, () -> bookingService.createBooking(request));
    }

    @Test
    void testCreateBooking_checkOutBeforeCheckIn_throwsException() {
        BookingRequest request = BookingRequest.builder()
                .roomId(1L)
                .guestName("Aarav Sharma")
                .guestEmail("aarav@example.com")
                .checkIn(LocalDate.now().plusDays(5))
                .checkOut(LocalDate.now().plusDays(2))
                .build();

        assertThrows(InvalidBookingException.class, () -> bookingService.createBooking(request));
    }

    @Test
    void testCreateBooking_noAvailability_throwsConflict() {
        LocalDate checkIn = LocalDate.now().plusDays(1);
        LocalDate checkOut = LocalDate.now().plusDays(3);
        BookingRequest request = BookingRequest.builder()
                .roomId(1L)
                .guestName("Aarav Sharma")
                .guestEmail("aarav@example.com")
                .checkIn(checkIn)
                .checkOut(checkOut)
                .build();

        when(roomRepository.findByIdWithLock(1L)).thenReturn(Optional.of(sampleRoom));
        when(bookingRepository.countOverlappingBookings(1L, checkIn, checkOut)).thenReturn(5L);

        assertThrows(RoomNotAvailableException.class, () -> bookingService.createBooking(request));
    }

    @Test
    void testCancelBooking_success() {
        Booking existing = Booking.builder()
                .id(1L)
                .bookingReference("HB12345678")
                .room(sampleRoom)
                .guestName("Aarav Sharma")
                .guestEmail("aarav@example.com")
                .checkIn(LocalDate.now().plusDays(2))
                .checkOut(LocalDate.now().plusDays(4))
                .pricePerNightSnapshot(new BigDecimal("15000.00"))
                .totalAmount(new BigDecimal("30000.00"))
                .status("CONFIRMED")
                .build();

        when(bookingRepository.findByBookingReferenceAndGuestEmail("HB12345678", "aarav@example.com"))
                .thenReturn(Optional.of(existing));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> invocation.getArgument(0));

        BookingResponse response = bookingService.cancelBooking("HB12345678", "aarav@example.com");

        assertEquals("CANCELLED", response.getStatus());
    }

    @Test
    void testCancelBooking_alreadyCancelled_throwsException() {
        Booking existing = Booking.builder()
                .id(1L)
                .bookingReference("HB12345678")
                .room(sampleRoom)
                .guestName("Aarav Sharma")
                .guestEmail("aarav@example.com")
                .checkIn(LocalDate.now().plusDays(2))
                .checkOut(LocalDate.now().plusDays(4))
                .pricePerNightSnapshot(new BigDecimal("15000.00"))
                .totalAmount(new BigDecimal("30000.00"))
                .status("CANCELLED")
                .build();

        when(bookingRepository.findByBookingReferenceAndGuestEmail("HB12345678", "aarav@example.com"))
                .thenReturn(Optional.of(existing));

        assertThrows(InvalidBookingException.class,
                () -> bookingService.cancelBooking("HB12345678", "aarav@example.com"));
    }
}
