export interface Hotel {
  id: number;
  name: string;
  location: string;
  description: string;
  amenities: string[];
  imageUrl: string;
  roomId: number;
  roomType: string;
  pricePerNight: number;
  totalRooms: number;
  availableRooms: number;
  createdAt: string;
}

export interface RoomAvailability {
  roomId: number;
  roomType: string;
  pricePerNight: number;
  totalRooms: number;
  availableRooms: number;
  checkIn: string;
  checkOut: string;
  numberOfNights: number;
  estimatedTotal: number;
}
