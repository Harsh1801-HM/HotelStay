import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Hotel } from '../../../core/models/hotel.model';
import { CurrencyInrPipe } from '../../pipes/currency-inr.pipe';

@Component({
  selector: 'app-hotel-card',
  standalone: true,
  imports: [CommonModule, CurrencyInrPipe],
  template: `
    <article class="hotel-card" (click)="viewDetails()">
      <div class="image-wrapper">
        @if (!imageError() && hotel.imageUrl) {
          <img
            [src]="hotel.imageUrl"
            [alt]="hotel.name"
            (error)="onImageError()"
            loading="lazy"
          />
        } @else {
          <div class="image-fallback">
            <span class="fallback-letter">{{ getInitials(hotel.name) }}</span>
          </div>
        }
      </div>

      <div class="card-content">
        <!-- Location & Rating Row -->
        <div class="meta-row">
          <div class="location-group">
            <svg class="loc-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span class="location-text">{{ hotel.location }}</span>
          </div>
          <div class="rating-badge">
            <span class="star">★</span>
            <span class="score">{{ getRating() }}</span>
            <span class="reviews">({{ getReviewCount() }})</span>
          </div>
        </div>

        <h3 class="hotel-name">{{ hotel.name }}</h3>
        <p class="room-type">{{ hotel.roomType }}</p>

        <div class="amenities-row">
          @for (amenity of hotel.amenities.slice(0, 3); track amenity) {
            <span class="amenity-tag">{{ amenity }}</span>
          }
          @if (hotel.amenities.length > 3) {
            <span class="amenity-tag more">+{{ hotel.amenities.length - 3 }}</span>
          }
        </div>

        <div class="card-bottom">
          <div class="pricing">
            <span class="price-value tabular-nums">{{ hotel.pricePerNight | currencyInr }}</span>
            <span class="price-unit">/ night</span>
          </div>
          <button
            type="button"
            class="btn btn-primary btn-sm action-btn"
            (click)="$event.stopPropagation(); viewDetails()"
          >
            View Details
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>
      </div>
    </article>
  `,
  styles: [`
    .hotel-card {
      background-color: var(--color-surface);
      border: 1px solid #e5e7eb;
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      cursor: pointer;
      height: 100%;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.04);
      transition: border-color var(--transition-normal), box-shadow var(--transition-normal), transform var(--transition-normal);

      &:hover {
        border-color: #cbd5e1;
        box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.08);
        transform: translateY(-2px);

        .image-wrapper img {
          transform: scale(1.03);
        }

        .action-btn {
          background-color: var(--color-brand-hover);
        }
      }

      &:active {
        transform: scale(0.99);
      }
    }

    .image-wrapper {
      position: relative;
      height: 220px;
      overflow: hidden;
      background-color: #f1f5f9;
      outline: 1px solid rgba(0, 0, 0, 0.06);
      outline-offset: -1px;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 350ms var(--ease-spring);
      }
    }

    .card-badges {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 2;

      .badge {
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(4px);

        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: currentColor;
        }
      }
    }

    .image-fallback {
      width: 100%;
      height: 100%;
      background-color: #1e293b;
      display: flex;
      align-items: center;
      justify-content: center;

      .fallback-letter {
        font-family: var(--font-serif);
        font-size: 2rem;
        font-weight: 700;
        color: #94a3b8;
        letter-spacing: 0.1em;
      }
    }

    .card-content {
      padding: 18px 20px 20px;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }

    .meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .location-group {
      display: flex;
      align-items: center;
      gap: 5px;
      color: var(--color-accent);

      .loc-icon {
        flex-shrink: 0;
      }
    }

    .location-text {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--color-text-secondary);
    }

    .rating-badge {
      display: flex;
      align-items: center;
      gap: 3px;
      font-size: 0.75rem;

      .star {
        color: #eab308;
      }

      .score {
        font-weight: 700;
        color: var(--color-text-primary);
      }

      .reviews {
        color: var(--color-text-tertiary);
      }
    }

    .hotel-name {
      font-family: var(--font-serif);
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--color-text-primary);
      margin-bottom: 4px;
      line-height: 1.3;
    }

    .room-type {
      font-size: 0.8125rem;
      color: var(--color-text-secondary);
      margin-bottom: 14px;
    }

    .amenities-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 20px;
    }

    .amenity-tag {
      font-size: 0.6875rem;
      padding: 3px 8px;
      background-color: var(--color-surface-subtle);
      border: 1px solid #f1f5f9;
      border-radius: var(--radius-xs);
      color: var(--color-text-secondary);
      font-weight: 500;

      &.more {
        color: var(--color-text-tertiary);
        background: transparent;
        border-color: transparent;
      }
    }

    .card-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: auto;
      padding-top: 14px;
      border-top: 1px solid #f1f5f9;
    }

    .pricing {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }

    .price-value {
      font-family: var(--font-sans);
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--color-text-primary);
      letter-spacing: -0.02em;
    }

    .price-unit {
      font-size: 0.75rem;
      color: var(--color-text-tertiary);
      font-weight: 400;
    }

    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.8125rem;
      font-weight: 600;
      padding: 8px 14px;
      border-radius: var(--radius-sm);
    }
  `]
})
export class HotelCardComponent {
  @Input({ required: true }) hotel!: Hotel;

  imageError = signal(false);

  constructor(private router: Router) {}

  onImageError(): void {
    this.imageError.set(true);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
  }

  getRating(): string {
    // Realistic seeded star ratings based on property ID
    const ratings: Record<number, string> = {
      1: '4.9',
      2: '4.9',
      3: '4.8',
      4: '4.7',
      5: '5.0'
    };
    return ratings[this.hotel.id] || '4.8';
  }

  getReviewCount(): number {
    const counts: Record<number, number> = {
      1: 342,
      2: 218,
      3: 185,
      4: 94,
      5: 412
    };
    return counts[this.hotel.id] || 120;
  }

  viewDetails(): void {
    this.router.navigate(['/hotels', this.hotel.id]);
  }
}
