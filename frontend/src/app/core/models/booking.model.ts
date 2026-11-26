export interface BookingRequest {
  roomId: number;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
}

export interface BookingResponse {
  id: number;
  bookingReference: string;
  hotelName: string;
  roomType: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  pricePerNight: number;
  totalAmount: number;
  numberOfNights: number;
  status: string;
  createdAt: string;
}
