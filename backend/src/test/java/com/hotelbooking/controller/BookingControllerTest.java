package com.hotelbooking.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hotelbooking.dto.BookingRequest;
import com.hotelbooking.dto.BookingResponse;
import com.hotelbooking.service.BookingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(BookingController.class)
class BookingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private BookingService bookingService;

    @Test
    void testCreateBooking_returns201() throws Exception {
        BookingRequest request = BookingRequest.builder()
                .roomId(1L)
                .guestName("Priya Patel")
                .guestEmail("priya@example.com")
                .checkIn(LocalDate.now().plusDays(1))
                .checkOut(LocalDate.now().plusDays(3))
                .build();

        BookingResponse response = BookingResponse.builder()
                .id(1L)
                .bookingReference("HBAB12CD34")
                .hotelName("The Taj Mahal Palace")
                .roomType("Deluxe Sea View")
                .guestName("Priya Patel")
                .guestEmail("priya@example.com")
                .checkIn(request.getCheckIn())
                .checkOut(request.getCheckOut())
                .pricePerNight(new BigDecimal("15000.00"))
                .totalAmount(new BigDecimal("30000.00"))
                .numberOfNights(2L)
                .status("CONFIRMED")
                .build();

        when(bookingService.createBooking(any(BookingRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.bookingReference").value("HBAB12CD34"))
                .andExpect(jsonPath("$.status").value("CONFIRMED"));
    }

    @Test
    void testGetBooking_found_returns200() throws Exception {
        BookingResponse response = BookingResponse.builder()
                .id(1L)
                .bookingReference("HBAB12CD34")
                .hotelName("The Taj Mahal Palace")
                .roomType("Deluxe Sea View")
                .guestName("Priya Patel")
                .guestEmail("priya@example.com")
                .status("CONFIRMED")
                .build();

        when(bookingService.getBookingByReference("HBAB12CD34", "priya@example.com"))
                .thenReturn(response);

        mockMvc.perform(get("/api/bookings/HBAB12CD34")
                        .param("email", "priya@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bookingReference").value("HBAB12CD34"))
                .andExpect(jsonPath("$.guestName").value("Priya Patel"));
    }

    @Test
    void testCancelBooking_returns200() throws Exception {
        BookingResponse response = BookingResponse.builder()
                .id(1L)
                .bookingReference("HBAB12CD34")
                .status("CANCELLED")
                .build();

        when(bookingService.cancelBooking("HBAB12CD34", "priya@example.com"))
                .thenReturn(response);

        mockMvc.perform(put("/api/bookings/HBAB12CD34/cancel")
                        .param("email", "priya@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }
}
