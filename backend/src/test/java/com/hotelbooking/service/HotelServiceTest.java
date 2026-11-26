package com.hotelbooking.service;

import com.hotelbooking.dto.HotelDto;
import com.hotelbooking.dto.HotelSearchRequest;
import com.hotelbooking.entity.Hotel;
import com.hotelbooking.entity.Room;
import com.hotelbooking.exception.HotelNotFoundException;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.HotelRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class HotelServiceTest {

    @Mock
    private HotelRepository hotelRepository;

    @Mock
    private BookingRepository bookingRepository;

    @InjectMocks
    private HotelService hotelService;

    private Hotel sampleHotel;
    private Room sampleRoom;

    @BeforeEach
    void setUp() {
        sampleRoom = Room.builder()
                .id(1L)
                .roomType("Deluxe Sea View")
                .pricePerNight(new BigDecimal("15000.00"))
                .totalRooms(8)
                .build();

        sampleHotel = Hotel.builder()
                .id(1L)
                .name("The Taj Mahal Palace")
                .location("Mumbai")
                .description("Iconic luxury hotel on the waterfront.")
                .amenities("WiFi,Swimming Pool,Spa")
                .imageUrl("https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800")
                .rooms(List.of(sampleRoom))
                .build();
        sampleRoom.setHotel(sampleHotel);
    }

    @Test
    void testGetAllHotels_returnsNonEmptyList() {
        when(hotelRepository.findAll()).thenReturn(List.of(sampleHotel));
        when(bookingRepository.countOverlappingBookings(eq(1L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(2L);

        List<HotelDto> result = hotelService.getAllHotels();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("The Taj Mahal Palace", result.get(0).getName());
        assertEquals(6, result.get(0).getAvailableRooms());
    }

    @Test
    void testGetHotelById_found() {
        when(hotelRepository.findById(1L)).thenReturn(Optional.of(sampleHotel));
        when(bookingRepository.countOverlappingBookings(eq(1L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(0L);

        HotelDto result = hotelService.getHotelById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("Mumbai", result.getLocation());
        assertEquals(8, result.getAvailableRooms());
    }

    @Test
    void testGetHotelById_notFound_throwsException() {
        when(hotelRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(HotelNotFoundException.class, () -> hotelService.getHotelById(99L));
    }

    @Test
    void testSearchHotels_byLocation() {
        when(hotelRepository.findByLocationContainingIgnoreCase("Mumbai")).thenReturn(List.of(sampleHotel));
        when(bookingRepository.countOverlappingBookings(eq(1L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(1L);

        HotelSearchRequest request = HotelSearchRequest.builder()
                .location("Mumbai")
                .checkIn(LocalDate.now().plusDays(1))
                .checkOut(LocalDate.now().plusDays(3))
                .build();

        List<HotelDto> result = hotelService.searchHotels(request);

        assertEquals(1, result.size());
        assertEquals("Mumbai", result.get(0).getLocation());
        assertEquals(7, result.get(0).getAvailableRooms());
    }
}
