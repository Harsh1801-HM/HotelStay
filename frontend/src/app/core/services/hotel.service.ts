import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Hotel, RoomAvailability } from '../models/hotel.model';

@Injectable({ providedIn: 'root' })
export class HotelService {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getAllHotels(): Observable<Hotel[]> {
    return this.http.get<Hotel[]>(`${this.baseUrl}/hotels`);
  }

  searchHotels(location?: string, checkIn?: string, checkOut?: string): Observable<Hotel[]> {
    let params = new HttpParams();
    if (location) params = params.set('location', location);
    if (checkIn) params = params.set('checkIn', checkIn);
    if (checkOut) params = params.set('checkOut', checkOut);
    return this.http.get<Hotel[]>(`${this.baseUrl}/hotels/search`, { params });
  }

  getHotelById(id: number): Observable<Hotel> {
    return this.http.get<Hotel>(`${this.baseUrl}/hotels/${id}`);
  }

  getRoomAvailability(hotelId: number, checkIn: string, checkOut: string): Observable<RoomAvailability> {
    const params = new HttpParams().set('checkIn', checkIn).set('checkOut', checkOut);
    return this.http.get<RoomAvailability>(`${this.baseUrl}/hotels/${hotelId}/availability`, { params });
  }

  getAlternativeHotels(hotelId: number, checkIn: string, checkOut: string): Observable<Hotel[]> {
    const params = new HttpParams().set('checkIn', checkIn).set('checkOut', checkOut);
    return this.http.get<Hotel[]>(`${this.baseUrl}/hotels/${hotelId}/alternatives`, { params });
  }
}
