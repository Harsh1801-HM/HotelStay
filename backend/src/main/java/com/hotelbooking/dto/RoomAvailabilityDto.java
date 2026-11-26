package com.hotelbooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = false)
public class RoomAvailabilityDto {
    private Long roomId;
    private String roomType;
    private BigDecimal pricePerNight;
    private Integer totalRooms;
    private Integer availableRooms;
    private LocalDate checkIn;
    private LocalDate checkOut;
    private Long numberOfNights;
    private BigDecimal estimatedTotal;
}
