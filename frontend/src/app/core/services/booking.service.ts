import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BookingRequest, BookingResponse } from '../models/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  createBooking(request: BookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(`${this.baseUrl}/bookings`, request);
  }

  getBooking(reference: string, email: string): Observable<BookingResponse> {
    const params = new HttpParams().set('email', email);
    return this.http.get<BookingResponse>(`${this.baseUrl}/bookings/${reference}`, { params });
  }

  cancelBooking(reference: string, email: string): Observable<BookingResponse> {
    const params = new HttpParams().set('email', email);
    return this.http.put<BookingResponse>(`${this.baseUrl}/bookings/${reference}/cancel`, {}, { params });
  }
}
