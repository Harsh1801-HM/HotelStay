import { Component, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { BookingResponse } from '../../../../core/models/booking.model';
import { BookingService } from '../../../../core/services/booking.service';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-manage-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CurrencyInrPipe],
  template: `
    <div class="page-enter container manage-page">
      <div class="header-block">
        <h1>Manage Your Reservation</h1>
        <p class="subtitle">Enter your unique booking reference and registered email to retrieve your itinerary or process cancellations.</p>
      </div>

      <!-- Split 2-Column Balanced Layout -->
      <div class="portal-grid">
        <!-- Left Column: Lookup Form -->
        <div class="form-col">
          <div class="card lookup-card">
            <div class="card-header-row">
              <h3>Retrieve Reservation</h3>
              <span class="secure-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                Secure Lookup
              </span>
            </div>

            <form [formGroup]="lookupForm" (ngSubmit)="findBooking()" class="lookup-form">
              <div class="form-group">
                <label for="reference">Booking Reference</label>
                <input
                  id="reference"
                  type="text"
                  formControlName="reference"
                  placeholder="e.g. HBX29KM7QR"
                  [class.error]="isInvalid('reference')"
                />
                @if (isInvalid('reference')) {
                  <span class="error-msg">A valid booking reference is required.</span>
                }
              </div>

              <div class="form-group">
                <label for="email">Guest Email Address</label>
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  placeholder="e.g. guest@example.com"
                  [class.error]="isInvalid('email')"
                />
                @if (isInvalid('email')) {
                  <span class="error-msg">Please enter a valid guest email address.</span>
                }
              </div>

              <button
                type="submit"
                class="btn btn-primary w-full search-btn"
                [disabled]="loading()"
              >
                @if (loading()) {
                  <span>Verifying Credentials...</span>
                } @else {
                  <span>Locate Reservation</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                }
              </button>
            </form>
          </div>

          @if (error()) {
            <div class="alert alert-error mt-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span>{{ error() }}</span>
            </div>
          }

          @if (cancelSuccess()) {
            <div class="alert alert-success mt-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              <span>{{ cancelSuccess() }}</span>
            </div>
          }
        </div>

        <!-- Right Column: Self-Service Concierge Info (Balancing empty space) -->
        <div class="info-col">
          <div class="card info-card">
            <h3>Reservation Policies & Support</h3>
            <ul class="policy-list">
              <li>
                <div class="policy-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <div>
                  <strong>Instant Online Cancellation</strong>
                  <p>Confirmed reservations can be cancelled directly through this portal with instant room release.</p>
                </div>
              </li>
              <li>
                <div class="policy-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>
                <div>
                  <strong>Official Confirmation Voucher</strong>
                  <p>Your booking reference acts as your authoritative check-in identifier at the property front desk.</p>
                </div>
              </li>
              <li>
                <div class="policy-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                </div>
                <div>
                  <strong>24/7 Priority Support</strong>
                  <p>Need itinerary modifications or special assistance? Reach concierge at <strong>support&#64;hotelstay.in</strong>.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Resulting Booking Details Section -->
      @if (booking(); as b) {
        <div class="card booking-result-card mt-4">
          <div class="result-header">
            <div>
              <div class="ref-pill">REFERENCE: {{ b.bookingReference }}</div>
              <h2>{{ b.hotelName }}</h2>
              <p class="room-type-text">{{ b.roomType }}</p>
            </div>
            <span
              class="badge status-badge"
              [class.badge-success]="b.status === 'CONFIRMED'"
              [class.badge-danger]="b.status === 'CANCELLED'"
            >
              {{ b.status }}
            </span>
          </div>

          <div class="details-grid">
            <div class="detail-cell">
              <span class="cell-label">Guest Name</span>
              <strong class="cell-value">{{ b.guestName }}</strong>
            </div>
            <div class="detail-cell">
              <span class="cell-label">Contact Email</span>
              <span class="cell-value">{{ b.guestEmail }}</span>
            </div>
            <div class="detail-cell">
              <span class="cell-label">Arrival</span>
              <strong class="cell-value">{{ b.checkIn | date:'mediumDate' }}</strong>
            </div>
            <div class="detail-cell">
              <span class="cell-label">Departure</span>
              <strong class="cell-value">{{ b.checkOut | date:'mediumDate' }}</strong>
            </div>
            <div class="detail-cell">
              <span class="cell-label">Duration</span>
              <span class="cell-value">{{ b.numberOfNights }} {{ b.numberOfNights === 1 ? 'Night' : 'Nights' }}</span>
            </div>
            <div class="detail-cell">
              <span class="cell-label">Total Amount</span>
              <strong class="cell-value highlight tabular-nums">{{ b.totalAmount | currencyInr }}</strong>
            </div>
          </div>

          <div class="action-footer">
            @if (b.status === 'CONFIRMED') {
              @if (!showCancelConfirm()) {
                <button
                  type="button"
                  class="btn btn-danger btn-sm"
                  (click)="showCancelConfirm.set(true)"
                >
                  Cancel Reservation
                </button>
              } @else {
                <div class="cancel-confirm-box">
                  <span class="confirm-prompt">Are you sure? This action will permanently release your room hold.</span>
                  <div class="confirm-actions">
                    <button
                      type="button"
                      class="btn btn-outline btn-sm"
                      (click)="showCancelConfirm.set(false)"
                      [disabled]="cancelLoading()"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      class="btn btn-danger btn-sm"
                      (click)="confirmCancel()"
                      [disabled]="cancelLoading()"
                    >
                      @if (cancelLoading()) {
                        Processing...
                      } @else {
                        Confirm Cancellation
                      }
                    </button>
                  </div>
                </div>
              }
            } @else {
              <div class="cancelled-notice">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
                <span>This reservation has been cancelled. The inventory has been returned to available rooms.</span>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .manage-page {
      padding-top: 48px;
      padding-bottom: 80px;
    }

    .header-block {
      margin-bottom: 32px;
    }

    .sub-label {
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--color-accent);
      display: block;
      margin-bottom: 4px;
    }

    .header-block h1 {
      font-size: 2.5rem;
      color: var(--color-text-primary);
      margin-bottom: 6px;
    }

    .subtitle {
      font-size: 0.9375rem;
      color: var(--color-text-secondary);
    }

    /* 2-Column Portal Grid */
    .portal-grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 28px;
    }

    .lookup-card {
      padding: 28px;
      background-color: #ffffff;
      border: 1px solid #d1d5db;
      border-radius: var(--radius-xl);
      box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.04);
    }

    .card-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      padding-bottom: 14px;
      border-bottom: 1px solid #f1f5f9;

      h3 {
        font-family: var(--font-sans);
        font-size: 1.0625rem;
        font-weight: 600;
      }
    }

    .secure-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.6875rem;
      font-weight: 600;
      padding: 3px 8px;
      background-color: #f1f5f9;
      border-radius: var(--radius-full);
      color: var(--color-text-secondary);
    }

    .lookup-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .search-btn {
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-weight: 600;
      margin-top: 4px;
    }

    /* Policy Info Column */
    .info-card {
      padding: 28px;
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: var(--radius-xl);
      height: 100%;

      h3 {
        font-family: var(--font-sans);
        font-size: 1rem;
        font-weight: 600;
        margin-bottom: 20px;
        color: var(--color-text-primary);
      }
    }

    .policy-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 20px;

      li {
        display: flex;
        gap: 12px;

        .policy-icon {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-sm);
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-brand);
          flex-shrink: 0;
        }

        strong {
          display: block;
          font-size: 0.8125rem;
          color: var(--color-text-primary);
          margin-bottom: 2px;
        }

        p {
          font-size: 0.75rem;
          color: var(--color-text-secondary);
          line-height: 1.5;
        }
      }
    }

    /* Result Card */
    .booking-result-card {
      padding: 32px;
      background-color: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-radius: var(--radius-xl);
      box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.08);
      animation: pageFade 200ms var(--ease-snappy);
    }

    .result-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 24px;
      padding-bottom: 18px;
      border-bottom: 1px solid #f1f5f9;

      h2 {
        font-size: 1.625rem;
        margin-bottom: 2px;
      }
    }

    .ref-pill {
      font-size: 0.6875rem;
      font-family: monospace;
      font-weight: 700;
      color: var(--color-accent);
      margin-bottom: 6px;
    }

    .room-type-text {
      font-size: 0.875rem;
      color: var(--color-text-secondary);
    }

    .status-badge {
      font-size: 0.8125rem;
      padding: 5px 12px;
      font-weight: 700;
      letter-spacing: 0.05em;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-bottom: 24px;
    }

    .detail-cell {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .cell-label {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-tertiary);
    }

    .cell-value {
      font-size: 0.9375rem;
      color: var(--color-text-primary);

      &.highlight {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--color-brand);
      }
    }

    .action-footer {
      padding-top: 18px;
      border-top: 1px solid #f1f5f9;
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }

    .cancel-confirm-box {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;

      .confirm-prompt {
        font-size: 0.8125rem;
        color: var(--color-danger);
        font-weight: 500;
      }

      .confirm-actions {
        display: flex;
        gap: 8px;
      }
    }

    .cancelled-notice {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.8125rem;
      color: var(--color-text-secondary);
      background-color: #f8fafc;
      padding: 8px 16px;
      border-radius: var(--radius-sm);
    }

    @media (max-width: 840px) {
      .portal-grid {
        grid-template-columns: 1fr;
      }
      .details-grid {
        grid-template-columns: 1fr 1fr;
      }
    }
  `]
})
export class ManageBookingComponent implements OnDestroy {
  lookupForm: FormGroup;
  booking = signal<BookingResponse | null>(null);
  loading = signal<boolean>(false);
  cancelLoading = signal<boolean>(false);
  error = signal<string | null>(null);
  cancelSuccess = signal<string | null>(null);
  showCancelConfirm = signal<boolean>(false);

  private sub?: Subscription;

  constructor(
    private fb: FormBuilder,
    private bookingService: BookingService
  ) {
    this.lookupForm = this.fb.group({
      reference: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.lookupForm.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  findBooking(): void {
    if (this.lookupForm.invalid) {
      this.lookupForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.cancelSuccess.set(null);
    this.booking.set(null);
    this.showCancelConfirm.set(false);

    const ref = this.lookupForm.get('reference')?.value.trim();
    const email = this.lookupForm.get('email')?.value.trim();

    this.sub = this.bookingService.getBooking(ref, email).subscribe({
      next: (res) => {
        this.booking.set(res);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        if (err.status === 404) {
          this.error.set('No booking was found matching this reference and email address.');
        } else {
          this.error.set('Failed to locate booking. Please check your details and try again.');
        }
      }
    });
  }

  confirmCancel(): void {
    const current = this.booking();
    if (!current) return;

    this.cancelLoading.set(true);
    this.error.set(null);

    this.bookingService.cancelBooking(current.bookingReference, current.guestEmail).subscribe({
      next: (res) => {
        this.booking.set(res);
        this.cancelLoading.set(false);
        this.showCancelConfirm.set(false);
        this.cancelSuccess.set('Your reservation has been cancelled successfully. Any room hold has been released.');
      },
      error: (err: HttpErrorResponse) => {
        this.cancelLoading.set(false);
        if (err.status === 400) {
          this.error.set('This reservation has already been cancelled.');
        } else {
          this.error.set('Failed to cancel booking. Please contact guest support.');
        }
      }
    });
  }
}
