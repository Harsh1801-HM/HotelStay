import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { Hotel } from '../../../../core/models/hotel.model';
import { BookingRequest } from '../../../../core/models/booking.model';
import { HotelService } from '../../../../core/services/hotel.service';
import { BookingService } from '../../../../core/services/booking.service';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CurrencyInrPipe],
  template: `
    <div class="page-enter container checkout-page">
      <a [routerLink]="['/hotels', hotelId]" class="back-link">← Back to Hotel Details</a>
      <h1 class="mt-1 mb-3">Complete Your Booking</h1>

      @if (loadingHotel()) {
        <div class="state-box">
          <div class="spinner"></div>
          <p class="mt-2">Preparing checkout...</p>
        </div>
      } @else if (hotelError()) {
        <div class="alert alert-error">{{ hotelError() }}</div>
      } @else if (hotel()) {
        @if (hotel(); as h) {
        <div class="checkout-grid">
          <!-- Guest Details Form -->
          <div class="card form-card">
            <h2>Guest Information</h2>
            <p class="form-subtitle">Please enter the primary guest details for check-in.</p>

            @if (submitError()) {
              <div class="alert alert-error mb-2">{{ submitError() }}</div>
            }

            <form [formGroup]="bookingForm" (ngSubmit)="onSubmit()" class="booking-form">
              <div class="form-group">
                <label for="guestName">Full Name</label>
                <input
                  id="guestName"
                  type="text"
                  formControlName="guestName"
                  placeholder="e.g. Aarav Sharma"
                  [class.error]="isInvalid('guestName')"
                />
                @if (isInvalid('guestName')) {
                  <span class="error-msg">
                    @if (bookingForm.get('guestName')?.errors?.['required']) {
                      Guest name is required.
                    } @else if (bookingForm.get('guestName')?.errors?.['minlength']) {
                      Guest name must be at least 2 characters.
                    }
                  </span>
                }
              </div>

              <div class="form-group">
                <label for="guestEmail">Email Address</label>
                <input
                  id="guestEmail"
                  type="email"
                  formControlName="guestEmail"
                  placeholder="e.g. aarav@example.com"
                  [class.error]="isInvalid('guestEmail')"
                />
                @if (isInvalid('guestEmail')) {
                  <span class="error-msg">
                    @if (bookingForm.get('guestEmail')?.errors?.['required']) {
                      Email address is required.
                    } @else if (bookingForm.get('guestEmail')?.errors?.['email']) {
                      Please enter a valid email address.
                    }
                  </span>
                }
              </div>

              <div class="date-row">
                <div class="form-group">
                  <label for="checkIn">Check-in Date</label>
                  <input
                    id="checkIn"
                    type="date"
                    formControlName="checkIn"
                    [min]="todayStr"
                    [class.error]="isInvalid('checkIn') || bookingForm.errors?.['pastCheckIn']"
                    (change)="onDatesUpdated()"
                  />
                  @if (bookingForm.get('checkIn')?.touched && bookingForm.errors?.['pastCheckIn']) {
                    <span class="error-msg">Check-in date cannot be in the past.</span>
                  }
                </div>

                <div class="form-group">
                  <label for="checkOut">Check-out Date</label>
                  <input
                    id="checkOut"
                    type="date"
                    formControlName="checkOut"
                    [min]="minCheckOutStr()"
                    [class.error]="isInvalid('checkOut') || bookingForm.errors?.['invalidDateRange']"
                    (change)="onDatesUpdated()"
                  />
                  @if (bookingForm.get('checkOut')?.touched && bookingForm.errors?.['invalidDateRange']) {
                    <span class="error-msg">Check-out must be after check-in date.</span>
                  }
                </div>
              </div>

              <button
                type="submit"
                class="btn btn-primary w-full mt-2"
                [disabled]="submitting() || bookingForm.invalid"
              >
                @if (submitting()) {
                  Confirming Reservation...
                } @else {
                  Confirm Booking
                }
              </button>
            </form>
          </div>

          <!-- Price Summary Panel -->
          <aside class="card summary-card">
            <h2>Price Summary</h2>
            <div class="hotel-mini">
              <h3>{{ h.name }}</h3>
              <p class="location">📍 {{ h.location }}</p>
              <span class="room-badge">{{ h.roomType }}</span>
            </div>

            <div class="summary-details">
              <div class="summary-row">
                <span>Check-in</span>
                <strong>{{ checkInVal() | date:'mediumDate' }}</strong>
              </div>
              <div class="summary-row">
                <span>Check-out</span>
                <strong>{{ checkOutVal() | date:'mediumDate' }}</strong>
              </div>
              <div class="summary-row">
                <span>Price per night</span>
                <span>{{ h.pricePerNight | currencyInr }}</span>
              </div>
              <div class="summary-row">
                <span>Number of nights</span>
                <span>{{ numberOfNights() }}</span>
              </div>
              <div class="summary-row">
                <span>Subtotal</span>
                <span>{{ subtotal() | currencyInr }}</span>
              </div>
              <div class="summary-row">
                <span>Tax (18% GST)</span>
                <span>{{ taxAmount() | currencyInr }}</span>
              </div>
              <div class="summary-row total-row">
                <span>Estimated Total</span>
                <strong>{{ estimatedTotal() | currencyInr }}</strong>
              </div>
            </div>

            <p class="tax-note">
              Note: Final authoritative total is calculated by the server upon confirmation.
            </p>
          </aside>
        </div>
        }
      }
    </div>
  `,
  styles: [`
    .checkout-page {
      padding-top: 32px;
      padding-bottom: 56px;
    }
    .back-link {
      color: var(--color-primary);
      font-weight: 500;
      font-size: 0.92rem;
    }
    .back-link:hover { text-decoration: underline; }
    h1 {
      color: var(--color-primary);
      font-size: 2.1rem;
    }
    .state-box {
      padding: 64px 0;
      text-align: center;
      color: var(--color-text-secondary);
    }
    .checkout-grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 28px;
      align-items: start;
    }
    .form-card, .summary-card {
      padding: 28px;
      border: 1px solid var(--color-border);
    }
    .form-card:hover, .summary-card:hover {
      transform: none;
    }
    .form-card h2, .summary-card h2 {
      color: var(--color-primary);
      font-size: 1.4rem;
      margin-bottom: 6px;
    }
    .form-subtitle {
      color: var(--color-text-secondary);
      font-size: 0.9rem;
      margin-bottom: 22px;
    }
    .booking-form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .date-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .hotel-mini {
      padding: 16px 0;
      border-bottom: 1px solid var(--color-border);
      margin-bottom: 16px;
    }
    .hotel-mini h3 {
      font-size: 1.15rem;
      color: var(--color-text);
      margin-bottom: 4px;
    }
    .hotel-mini .location {
      font-size: 0.85rem;
      color: var(--color-text-secondary);
      margin-bottom: 8px;
    }
    .room-badge {
      display: inline-block;
      background: #eff6ff;
      color: var(--color-primary);
      font-size: 0.8rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 16px;
    }
    .summary-details {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.92rem;
      color: var(--color-text-secondary);
    }
    .total-row {
      padding-top: 14px;
      margin-top: 4px;
      border-top: 1px solid var(--color-border);
      font-size: 1.15rem;
      color: var(--color-primary);
    }
    .tax-note {
      margin-top: 16px;
      font-size: 0.78rem;
      color: var(--color-text-light);
      line-height: 1.5;
    }
    @media (max-width: 860px) {
      .checkout-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 520px) {
      .date-row { grid-template-columns: 1fr; }
    }
  `]
})
export class CheckoutComponent implements OnInit, OnDestroy {
  hotel = signal<Hotel | null>(null);
  loadingHotel = signal(true);
  hotelError = signal<string | null>(null);
  submitting = signal(false);
  submitError = signal<string | null>(null);

  hotelId = 0;
  todayStr: string;
  minCheckOutStr = signal<string>('');
  checkInVal = signal<string>('');
  checkOutVal = signal<string>('');

  bookingForm: FormGroup;
  private subs = new Subscription();

  numberOfNights = computed(() => {
    const ci = this.checkInVal();
    const co = this.checkOutVal();
    if (!ci || !co || co <= ci) return 0;
    const diffMs = new Date(co).getTime() - new Date(ci).getTime();
    return Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
  });

  subtotal = computed(() => {
    const h = this.hotel();
    if (!h) return 0;
    return h.pricePerNight * this.numberOfNights();
  });

  taxAmount = computed(() => Math.round(this.subtotal() * 0.18));
  estimatedTotal = computed(() => this.subtotal() + this.taxAmount());

  constructor(
    private fb: FormBuilder,
    private hotelService: HotelService,
    private bookingService: BookingService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    this.todayStr = this.formatDate(today);
    const tomorrowStr = this.formatDate(tomorrow);
    this.minCheckOutStr.set(tomorrowStr);
    this.checkInVal.set(this.todayStr);
    this.checkOutVal.set(tomorrowStr);

    this.bookingForm = this.fb.group(
      {
        guestName: ['', [Validators.required, Validators.minLength(2)]],
        guestEmail: ['', [Validators.required, Validators.email]],
        checkIn: [this.todayStr, Validators.required],
        checkOut: [tomorrowStr, Validators.required]
      },
      { validators: [this.dateValidator.bind(this)] }
    );
  }

  ngOnInit(): void {
    this.hotelId = Number(this.route.snapshot.paramMap.get('hotelId'));
    const qp = this.route.snapshot.queryParams;
    const qpCheckIn = qp['checkIn'] as string | undefined;
    const qpCheckOut = qp['checkOut'] as string | undefined;

    if (qpCheckIn && qpCheckOut && qpCheckOut > qpCheckIn) {
      this.bookingForm.patchValue({ checkIn: qpCheckIn, checkOut: qpCheckOut });
      this.checkInVal.set(qpCheckIn);
      this.checkOutVal.set(qpCheckOut);
      const nextDay = new Date(qpCheckIn);
      nextDay.setDate(nextDay.getDate() + 1);
      this.minCheckOutStr.set(this.formatDate(nextDay));
    }

    if (!this.hotelId || isNaN(this.hotelId)) {
      this.hotelError.set('Invalid hotel selected.');
      this.loadingHotel.set(false);
      return;
    }

    this.subs.add(
      this.hotelService.getHotelById(this.hotelId).subscribe({
        next: (data) => {
          this.hotel.set(data);
          this.loadingHotel.set(false);
        },
        error: () => {
          this.hotelError.set('Unable to load hotel information.');
          this.loadingHotel.set(false);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  onDatesUpdated(): void {
    const ci = this.bookingForm.get('checkIn')?.value as string;
    const co = this.bookingForm.get('checkOut')?.value as string;

    if (ci) {
      const nextDay = new Date(ci);
      nextDay.setDate(nextDay.getDate() + 1);
      this.minCheckOutStr.set(this.formatDate(nextDay));
    }
    this.checkInVal.set(ci || '');
    this.checkOutVal.set(co || '');
  }

  isInvalid(controlName: string): boolean {
    const control = this.bookingForm.get(controlName);
    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }

  onSubmit(): void {
    if (this.bookingForm.invalid || !this.hotel()) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const formVal = this.bookingForm.value as {
      guestName: string;
      guestEmail: string;
      checkIn: string;
      checkOut: string;
    };

    const request: BookingRequest = {
      roomId: this.hotel()!.roomId,
      guestName: formVal.guestName.trim(),
      guestEmail: formVal.guestEmail.trim(),
      checkIn: formVal.checkIn,
      checkOut: formVal.checkOut
    };

    this.submitting.set(true);
    this.submitError.set(null);

    this.subs.add(
      this.bookingService.createBooking(request).subscribe({
        next: (response) => {
          this.submitting.set(false);
          this.router.navigate(['/booking-confirmation'], {
            state: { booking: response }
          });
        },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          const apiMessage = (err.error as { message?: string } | null)?.message;
          if (err.status === 409) {
            this.submitError.set(apiMessage || 'No rooms available for the selected dates.');
          } else {
            this.submitError.set(apiMessage || 'Failed to complete booking. Please try again.');
          }
        }
      })
    );
  }

  private dateValidator(group: AbstractControl): ValidationErrors | null {
    const ci = group.get('checkIn')?.value as string;
    const co = group.get('checkOut')?.value as string;
    const errors: ValidationErrors = {};

    if (ci && ci < this.todayStr) {
      errors['pastCheckIn'] = true;
    }
    if (ci && co && co <= ci) {
      errors['invalidDateRange'] = true;
    }
    return Object.keys(errors).length > 0 ? errors : null;
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
