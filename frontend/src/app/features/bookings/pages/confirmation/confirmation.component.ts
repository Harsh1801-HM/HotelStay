import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { BookingResponse } from '../../../../core/models/booking.model';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyInrPipe],
  template: `
    <div class="page-enter container confirm-page">
      @if (!booking()) {
        <div class="card error-card text-center">
          <h2>No Booking Details Found</h2>
          <p class="mt-1 mb-3">
            It looks like you navigated here directly without an active booking session.
          </p>
          <a routerLink="/manage-booking" class="btn btn-primary">Go to Manage Booking</a>
        </div>
      } @else {
        <div class="card confirm-card">
          <div class="success-icon">✅</div>
          <h1>Booking Confirmed!</h1>
          <p class="subtitle">Thank you, {{ booking()!.guestName }}. Your reservation is all set.</p>

          <div class="ref-box">
            <span class="ref-label">Booking Reference</span>
            <div class="ref-row">
              <strong class="ref-code">{{ booking()!.bookingReference }}</strong>
              <button type="button" class="copy-btn" (click)="copyReference()">
                {{ copied() ? 'Copied!' : 'Copy' }}
              </button>
            </div>
          </div>

          <p class="save-note">
            Save your booking reference to manage or cancel your booking.
          </p>

          <div class="details-table">
            <div class="detail-row">
              <span class="label">Hotel</span>
              <span class="value">{{ booking()!.hotelName }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Room Type</span>
              <span class="value">{{ booking()!.roomType }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Guest Name</span>
              <span class="value">{{ booking()!.guestName }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Guest Email</span>
              <span class="value">{{ booking()!.guestEmail }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Check-in</span>
              <span class="value">{{ booking()!.checkIn | date:'mediumDate' }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Check-out</span>
              <span class="value">{{ booking()!.checkOut | date:'mediumDate' }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Nights</span>
              <span class="value">{{ booking()!.numberOfNights }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Total Amount</span>
              <span class="value total">{{ booking()!.totalAmount | currencyInr }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Status</span>
              <span class="value">
                <span class="badge badge-success">{{ booking()!.status }}</span>
              </span>
            </div>
          </div>

          <div class="cta-actions">
            <a routerLink="/" class="btn btn-outline">Book Another Hotel</a>
            <a routerLink="/manage-booking" class="btn btn-primary">Manage Booking</a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .confirm-page {
      padding-top: 48px;
      padding-bottom: 64px;
      max-width: 720px;
    }
    .confirm-card, .error-card {
      padding: 40px 36px;
      border: 1px solid var(--color-border);
    }
    .confirm-card:hover, .error-card:hover {
      transform: none;
    }
    .success-icon {
      font-size: 3.5rem;
      text-align: center;
      margin-bottom: 12px;
    }
    .confirm-card h1 {
      text-align: center;
      color: var(--color-primary);
      font-size: 2.2rem;
      margin-bottom: 8px;
    }
    .subtitle {
      text-align: center;
      color: var(--color-text-secondary);
      margin-bottom: 28px;
    }
    .ref-box {
      background: #eff6ff;
      border: 1.5px dashed var(--color-primary);
      border-radius: var(--radius-md);
      padding: 18px 24px;
      text-align: center;
      margin-bottom: 12px;
    }
    .ref-label {
      display: block;
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: var(--color-text-secondary);
      font-weight: 600;
      margin-bottom: 6px;
    }
    .ref-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }
    .ref-code {
      font-size: 1.6rem;
      letter-spacing: 2px;
      color: var(--color-primary);
    }
    .copy-btn {
      padding: 6px 14px;
      border-radius: var(--radius-sm);
      background: var(--color-primary);
      color: #ffffff;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .copy-btn:hover {
      background: var(--color-primary-light);
    }
    .save-note {
      text-align: center;
      font-size: 0.85rem;
      color: var(--color-text-secondary);
      margin-bottom: 28px;
    }
    .details-table {
      border-top: 1px solid var(--color-border);
      margin-bottom: 32px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 13px 0;
      border-bottom: 1px solid var(--color-border);
      font-size: 0.95rem;
    }
    .detail-row .label {
      color: var(--color-text-secondary);
    }
    .detail-row .value {
      font-weight: 600;
      color: var(--color-text);
    }
    .detail-row .total {
      font-size: 1.15rem;
      color: var(--color-primary);
    }
    .cta-actions {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    @media (max-width: 560px) {
      .confirm-card { padding: 28px 20px; }
      .cta-actions a { width: 100%; }
    }
  `]
})
export class ConfirmationComponent {
  booking = signal<BookingResponse | null>(null);
  copied = signal(false);

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = (nav?.extras.state ?? history.state) as { booking?: BookingResponse } | undefined;
    if (state?.booking) {
      this.booking.set(state.booking);
    }
  }

  copyReference(): void {
    const ref = this.booking()?.bookingReference;
    if (!ref) return;
    navigator.clipboard?.writeText(ref).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    });
  }
}
