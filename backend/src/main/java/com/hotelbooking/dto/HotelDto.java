package com.hotelbooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = false)
public class HotelDto {
    private Long id;
    private String name;
    private String location;
    private String description;
    private List<String> amenities;
    private String imageUrl;
    private Long roomId;
    private String roomType;
    private BigDecimal pricePerNight;
    private Integer totalRooms;
    private Integer availableRooms;
    private LocalDateTime createdAt;
}
