import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Hotel, RoomAvailability } from '../../../../core/models/hotel.model';
import { HotelService } from '../../../../core/services/hotel.service';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-hotel-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CurrencyInrPipe],
  template: `
    <div class="page-enter">
      @if (loading()) {
        <div class="container state-box">
          <div class="spinner"></div>
          <p class="mt-2">Loading hotel details...</p>
        </div>
      } @else if (error()) {
        <div class="container mt-4">
          <div class="alert alert-error">{{ error() }}</div>
          <a routerLink="/hotels" class="btn btn-outline mt-2">← Back to Hotels</a>
        </div>
      } @else if (hotel()) {
        @if (hotel(); as h) {
        <!-- Hero Image -->
        <section class="detail-hero">
          @if (!imageError() && h.imageUrl) {
            <img [src]="h.imageUrl" [alt]="h.name" (error)="imageError.set(true)" />
          } @else {
            <div class="hero-fallback"></div>
          }
          <div class="hero-overlay"></div>
          <div class="container hero-content">
            <a routerLink="/hotels" class="back-link">← Back to Hotels</a>
            <h1>{{ h.name }}</h1>
            <p class="location">📍 {{ h.location }}</p>
          </div>
        </section>

        <!-- Main Content -->
        <section class="container detail-body">
          <div class="detail-grid">
            <!-- Left Column: Info & Amenities -->
            <div class="info-col">
              <div class="card section-card">
                <h2>About This Property</h2>
                <p class="description">{{ h.description }}</p>

                <h3 class="mt-3 mb-2">Amenities</h3>
                <div class="amenities-grid">
                  @for (amenity of h.amenities; track amenity) {
                    <div class="amenity-item">
                      <span class="check">✓</span>
                      <span>{{ amenity }}</span>
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Right Column: Date Selector & Room Card -->
            <div class="booking-col">
              <div class="card booking-card">
                <div class="room-header">
                  <div>
                    <span class="room-label">Room Category</span>
                    <h3>{{ availability()?.roomType || h.roomType }}</h3>
                  </div>
                  <div class="price-tag">
                    <span class="amount">{{ (availability()?.pricePerNight || h.pricePerNight) | currencyInr }}</span>
                    <span class="unit">/ night</span>
                  </div>
                </div>

                <form [formGroup]="dateForm" class="date-form">
                  <div class="form-group">
                    <label for="checkIn">Check-in Date</label>
                    <input
                      id="checkIn"
                      type="date"
                      formControlName="checkIn"
                      [min]="todayStr"
                      (change)="onDateChange()"
                    />
                  </div>

                  <div class="form-group">
                    <label for="checkOut">Check-out Date</label>
                    <input
                      id="checkOut"
                      type="date"
                      formControlName="checkOut"
                      [min]="minCheckOutStr()"
                      (change)="onDateChange()"
                    />
                  </div>
                </form>

                @if (availabilityLoading()) {
                  <div class="avail-loading">
                    <div class="spinner small-spinner"></div>
                    <span>Checking live availability...</span>
                  </div>
                } @else if (availabilityError()) {
                  <div class="alert alert-error mt-2">{{ availabilityError() }}</div>
                } @else if (availability()) {
                  @if (availability(); as avail) {
                  <div class="avail-summary">
                    <div class="summary-row">
                      <span>Availability</span>
                      @if (avail.availableRooms > 0) {
                        <span class="badge badge-success">{{ avail.availableRooms }} Rooms Available</span>
                      } @else {
                        <span class="badge badge-danger">Sold Out</span>
                      }
                    </div>
                    <div class="summary-row">
                      <span>Duration</span>
                      <strong>{{ avail.numberOfNights }} {{ avail.numberOfNights === 1 ? 'Night' : 'Nights' }}</strong>
                    </div>
                    <div class="summary-row total-row">
                      <span>Estimated Total</span>
                      <strong>{{ avail.estimatedTotal | currencyInr }}</strong>
                    </div>
                  </div>

                  @if (avail.availableRooms === 0) {
                    <div class="alert alert-error mt-2">
                      No availability at this property for selected dates.
                    </div>

                    <!-- Surprise Feature: Alternative Stays on Same Dates -->
                    @if (alternatives().length > 0) {
                      <div class="alternatives-box mt-3">
                        <div class="alternatives-header">
                          <span class="alt-badge">SMART RECOMMENDATION</span>
                          <h4>Available Stays on Your Exact Dates</h4>
                          <p class="alt-sub">Don't adjust your travel plans. These premier hotels have rooms ready for this stay:</p>
                        </div>

                        <div class="alt-list">
                          @for (alt of alternatives().slice(0, 2); track alt.id) {
                            <div class="alt-card" (click)="switchToHotel(alt.id)">
                              <div class="alt-info">
                                <strong>{{ alt.name }}</strong>
                                <span class="alt-loc">📍 {{ alt.location }}</span>
                                <span class="alt-rooms">{{ alt.availableRooms }} rooms open</span>
                              </div>
                              <div class="alt-action">
                                <span class="alt-price">{{ alt.pricePerNight | currencyInr }}<small>/nt</small></span>
                                <span class="alt-switch-btn">Switch Hotel →</span>
                              </div>
                            </div>
                          }
                        </div>
                      </div>
                    }
                  }

                  <button
                    type="button"
                    class="btn btn-primary w-full mt-3"
                    [disabled]="avail.availableRooms === 0 || availabilityLoading()"
                    (click)="bookNow()"
                  >
                    Book Now
                  </button>
                  }
                }
              </div>
            </div>
          </div>
        </section>
        }
      }
    </div>
  `,
  styles: [`
    .state-box {
      padding: 80px 0;
      text-align: center;
      color: var(--color-text-secondary);
    }

    /* Alternatives Box Styles */
    .alternatives-box {
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: var(--radius-lg);
      padding: 18px;
    }

    .alternatives-header {
      margin-bottom: 14px;
    }

    .alt-badge {
      display: inline-block;
      font-size: 0.625rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--color-accent);
      margin-bottom: 4px;
    }

    .alternatives-header h4 {
      font-family: var(--font-sans);
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--color-text-primary);
      margin-bottom: 4px;
    }

    .alt-sub {
      font-size: 0.75rem;
      color: var(--color-text-secondary);
      line-height: 1.4;
    }

    .alt-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .alt-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      background-color: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all var(--transition-fast);

      &:hover {
        border-color: var(--color-brand);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        transform: translateY(-1px);

        .alt-switch-btn {
          color: var(--color-brand);
        }
      }
    }

    .alt-info {
      display: flex;
      flex-direction: column;
      gap: 2px;

      strong {
        font-size: 0.8125rem;
        color: var(--color-text-primary);
      }

      .alt-loc {
        font-size: 0.6875rem;
        color: var(--color-text-secondary);
      }

      .alt-rooms {
        font-size: 0.6875rem;
        font-weight: 600;
        color: var(--color-success);
      }
    }

    .alt-action {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }

    .alt-price {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--color-text-primary);

      small {
        font-size: 0.6875rem;
        font-weight: 400;
        color: var(--color-text-tertiary);
      }
    }

    .alt-switch-btn {
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--color-accent);
      transition: color var(--transition-fast);
    }

    .detail-hero {
      position: relative;
      height: 380px;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      color: #ffffff;
    }
    .detail-hero img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .hero-fallback {
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, #1a3c5e 0%, #2a5280 70%, #c9a84c 100%);
    }
    .hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.25) 100%);
    }
    .hero-content {
      position: relative;
      z-index: 2;
      padding-bottom: 36px;
      width: 100%;
    }
    .back-link {
      display: inline-block;
      color: #e2e8f0;
      font-size: 0.9rem;
      margin-bottom: 12px;
      transition: color 0.2s;
    }
    .back-link:hover { color: #c9a84c; }
    .hero-content h1 {
      font-size: 2.75rem;
      margin-bottom: 6px;
    }
    .location {
      font-size: 1.05rem;
      color: #e2e8f0;
    }
    .detail-body {
      padding-top: 36px;
      padding-bottom: 56px;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: 28px;
      align-items: start;
    }
    .section-card, .booking-card {
      padding: 28px;
      border: 1px solid var(--color-border);
    }
    .section-card:hover, .booking-card:hover {
      transform: none;
    }
    .section-card h2 {
      color: var(--color-primary);
      font-size: 1.5rem;
      margin-bottom: 14px;
    }
    .description {
      color: var(--color-text-secondary);
      line-height: 1.8;
      font-size: 1rem;
    }
    .amenities-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .amenity-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      background: var(--color-bg);
      border-radius: var(--radius-sm);
      font-size: 0.92rem;
      font-weight: 500;
    }
    .check {
      color: var(--color-success);
      font-weight: 700;
    }
    .room-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--color-border);
      margin-bottom: 20px;
      gap: 12px;
    }
    .room-label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--color-text-secondary);
      font-weight: 600;
    }
    .room-header h3 {
      color: var(--color-primary);
      font-size: 1.25rem;
    }
    .price-tag {
      text-align: right;
    }
    .price-tag .amount {
      font-size: 1.4rem;
      font-weight: 700;
      color: var(--color-primary);
      display: block;
    }
    .price-tag .unit {
      font-size: 0.8rem;
      color: var(--color-text-secondary);
    }
    .date-form {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-bottom: 20px;
    }
    .avail-loading {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 0;
      color: var(--color-text-secondary);
      font-size: 0.9rem;
    }
    .small-spinner {
      width: 22px;
      height: 22px;
      margin: 0;
    }
    .avail-summary {
      background: var(--color-bg);
      border-radius: var(--radius-sm);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.92rem;
      color: var(--color-text-secondary);
    }
    .total-row {
      padding-top: 12px;
      border-top: 1px solid var(--color-border);
      font-size: 1.05rem;
      color: var(--color-primary);
    }
    @media (max-width: 900px) {
      .detail-grid { grid-template-columns: 1fr; }
      .hero-content h1 { font-size: 2rem; }
    }
    @media (max-width: 520px) {
      .date-form { grid-template-columns: 1fr; }
      .amenities-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HotelDetailComponent implements OnInit, OnDestroy {
  hotel = signal<Hotel | null>(null);
  availability = signal<RoomAvailability | null>(null);
  alternatives = signal<Hotel[]>([]);
  loading = signal(true);
  availabilityLoading = signal(false);
  error = signal<string | null>(null);
  availabilityError = signal<string | null>(null);
  imageError = signal(false);

  todayStr: string;
  minCheckOutStr = signal<string>('');
  dateForm: FormGroup;

  private hotelId = 0;
  private subs = new Subscription();

  constructor(
    private fb: FormBuilder,
    private hotelService: HotelService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    this.todayStr = this.formatDate(today);
    const tomorrowStr = this.formatDate(tomorrow);
    this.minCheckOutStr.set(tomorrowStr);

    this.dateForm = this.fb.group({
      checkIn: [this.todayStr, Validators.required],
      checkOut: [tomorrowStr, Validators.required]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.hotelId = Number(idParam);

    const qp = this.route.snapshot.queryParams;
    const qpCheckIn = qp['checkIn'] as string | undefined;
    const qpCheckOut = qp['checkOut'] as string | undefined;

    if (qpCheckIn && qpCheckOut && qpCheckOut > qpCheckIn) {
      this.dateForm.patchValue({ checkIn: qpCheckIn, checkOut: qpCheckOut });
      const nextDay = new Date(qpCheckIn);
      nextDay.setDate(nextDay.getDate() + 1);
      this.minCheckOutStr.set(this.formatDate(nextDay));
    }

    if (!this.hotelId || isNaN(this.hotelId)) {
      this.error.set('Invalid hotel identifier.');
      this.loading.set(false);
      return;
    }

    this.subs.add(
      this.hotelService.getHotelById(this.hotelId).subscribe({
        next: (data) => {
          this.hotel.set(data);
          this.loading.set(false);
          this.checkAvailability();
        },
        error: () => {
          this.error.set('Hotel not found or server unavailable.');
          this.loading.set(false);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  onDateChange(): void {
    const checkInVal = this.dateForm.get('checkIn')?.value as string;
    if (checkInVal) {
      const checkInDate = new Date(checkInVal);
      const nextDay = new Date(checkInDate);
      nextDay.setDate(checkInDate.getDate() + 1);
      const nextDayStr = this.formatDate(nextDay);
      this.minCheckOutStr.set(nextDayStr);

      const checkOutVal = this.dateForm.get('checkOut')?.value as string;
      if (!checkOutVal || checkOutVal <= checkInVal) {
        this.dateForm.patchValue({ checkOut: nextDayStr });
      }
    }
    this.checkAvailability();
  }

  checkAvailability(): void {
    const { checkIn, checkOut } = this.dateForm.value as { checkIn: string; checkOut: string };
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      this.availabilityError.set('Check-out date must be after check-in date.');
      return;
    }

    this.availabilityLoading.set(true);
    this.availabilityError.set(null);

    this.subs.add(
      this.hotelService.getRoomAvailability(this.hotelId, checkIn, checkOut).subscribe({
        next: (avail) => {
          this.availability.set(avail);
          this.availabilityLoading.set(false);

          // If sold out, query alternative stays for the exact same stay dates
          if (avail.availableRooms === 0) {
            this.fetchAlternativeHotels(checkIn, checkOut);
          } else {
            this.alternatives.set([]);
          }
        },
        error: () => {
          this.availabilityError.set('Unable to verify availability for the selected dates.');
          this.availabilityLoading.set(false);
        }
      })
    );
  }

  fetchAlternativeHotels(checkIn: string, checkOut: string): void {
    this.subs.add(
      this.hotelService.getAlternativeHotels(this.hotelId, checkIn, checkOut).subscribe({
        next: (alts) => {
          this.alternatives.set(alts);
        },
        error: () => {
          this.alternatives.set([]);
        }
      })
    );
  }

  switchToHotel(altHotelId: number): void {
    const { checkIn, checkOut } = this.dateForm.value as { checkIn: string; checkOut: string };
    this.router.navigate(['/hotels', altHotelId], {
      queryParams: { checkIn, checkOut }
    });
  }

  bookNow(): void {
    const { checkIn, checkOut } = this.dateForm.value as { checkIn: string; checkOut: string };
    this.router.navigate(['/book', this.hotelId], {
      queryParams: { checkIn, checkOut }
    });
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
