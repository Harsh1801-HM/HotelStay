import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Hotel } from '../../../../core/models/hotel.model';
import { HotelService } from '../../../../core/services/hotel.service';
import { HotelCardComponent } from '../../../../shared/components/hotel-card/hotel-card.component';

@Component({
  selector: 'app-hotel-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HotelCardComponent],
  template: `
    <div class="page-enter container list-page">
      <div class="page-header">
        <div class="eyebrow-row">
          <span class="count-tag tabular-nums">{{ filteredHotels().length }} Properties Found</span>
        </div>
        <h1>Property Collection</h1>
        <p class="header-desc">Direct hotel inventory across premier destinations with real-time room availability.</p>
      </div>

      <!-- High-Density Filter Bar -->
      <div class="filter-panel card">
        <form [formGroup]="filterForm" (ngSubmit)="applySearch()" class="filter-controls">
          <div class="control-field location-field">
            <label for="searchLocation">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              Destination / Keyword
            </label>
            <input
              id="searchLocation"
              type="text"
              formControlName="location"
              placeholder="e.g. Mumbai, Chennai, Palace..."
            />
          </div>

          <div class="control-field sort-field">
            <label for="sortOrder">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <polyline points="19 12 12 19 5 12"/>
              </svg>
              Sort By
            </label>
            <select id="sortOrder" formControlName="sortOrder" (change)="onSortChange()">
              <option value="none">Recommended</option>
              <option value="asc">Price: Low to High</option>
              <option value="desc">Price: High to Low</option>
            </select>
          </div>

          <button type="submit" class="btn btn-primary search-action-btn">
            Filter Properties
          </button>
        </form>

        <div class="amenities-strip">
          <span class="amenity-strip-label">Filter by Amenities:</span>
          <div class="pill-group">
            @for (amenity of availableAmenities; track amenity) {
              <button
                type="button"
                class="pill-filter"
                [class.active]="selectedAmenities().includes(amenity)"
                (click)="toggleAmenity(amenity)"
              >
                @if (selectedAmenities().includes(amenity)) {
                  <span class="check-mark">✓</span>
                }
                {{ amenity }}
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Active Filters Row -->
      @if (hasActiveFilters()) {
        <div class="active-chips-row">
          @if (activeLocation()) {
            <span class="active-chip">
              Location: <strong>{{ activeLocation() }}</strong>
              <button type="button" (click)="clearLocation()" aria-label="Clear location">✕</button>
            </span>
          }
          @if (checkIn() && checkOut()) {
            <span class="active-chip">
              Stay: <strong>{{ checkIn() | date:'mediumDate' }} – {{ checkOut() | date:'mediumDate' }}</strong>
              <button type="button" (click)="clearDates()" aria-label="Clear dates">✕</button>
            </span>
          }
          @for (amenity of selectedAmenities(); track amenity) {
            <span class="active-chip">
              {{ amenity }}
              <button type="button" (click)="toggleAmenity(amenity)" aria-label="Remove amenity">✕</button>
            </span>
          }
          <button type="button" class="btn btn-outline btn-sm reset-btn" (click)="clearAllFilters()">
            Reset All Filters
          </button>
        </div>
      }

      <!-- Results Grid -->
      @if (loading()) {
        <div class="state-box">
          <div class="spinner"></div>
          <p class="state-msg">Syncing inventory status...</p>
        </div>
      } @else if (error()) {
        <div class="alert alert-error mt-3">
          {{ error() }}
        </div>
      } @else if (filteredHotels().length === 0) {
        <div class="empty-state card">
          <div class="empty-badge">0 PROPERTIES FOUND</div>
          <h3>No properties match your active criteria</h3>
          <p>Try clearing active amenity filters or adjusting your destination search keyword.</p>
          <button type="button" class="btn btn-primary btn-sm mt-3" (click)="clearAllFilters()">
            Clear All Filters
          </button>
        </div>
      } @else {
        <div class="hotels-grid">
          @for (hotel of filteredHotels(); track hotel.id) {
            <app-hotel-card [hotel]="hotel"></app-hotel-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .list-page {
      padding-top: 40px;
      padding-bottom: 72px;
    }

    .page-header {
      margin-bottom: 28px;
    }

    .eyebrow-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
    }

    .eyebrow-label {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--color-text-tertiary);
    }

    .count-tag {
      font-size: 0.6875rem;
      padding: 2px 10px;
      background-color: var(--color-surface);
      border: 1px solid #cbd5e1;
      border-radius: var(--radius-full);
      color: var(--color-text-secondary);
      font-weight: 600;
    }

    .page-header h1 {
      font-size: 2.25rem;
      color: var(--color-text-primary);
      margin-bottom: 6px;
    }

    .header-desc {
      color: var(--color-text-secondary);
      font-size: 0.9375rem;
    }

    /* Filter Panel */
    .filter-panel {
      padding: 20px 22px;
      margin-bottom: 24px;
      background-color: #ffffff;
      border: 1px solid #d1d5db;
      border-radius: var(--radius-xl);
      box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.04);
    }

    .filter-controls {
      display: grid;
      grid-template-columns: 2fr 1.2fr auto;
      gap: 16px;
      align-items: flex-end;
      padding-bottom: 18px;
      border-bottom: 1px solid #f1f5f9;
    }

    .control-field {
      display: flex;
      flex-direction: column;
      gap: 7px;

      label {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--color-text-secondary);
      }

      input, select {
        height: 44px;
        background-color: #ffffff;
        border: 1.5px solid #d1d5db;
        border-radius: var(--radius-sm);
        padding: 0 14px;
        font-size: 0.875rem;
        color: var(--color-text-primary);
        outline: none;
        transition: border-color var(--transition-fast), box-shadow var(--transition-fast);

        &:focus {
          border-color: var(--color-brand);
          box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.08);
        }
      }
    }

    .search-action-btn {
      height: 44px;
      padding: 0 22px;
      font-weight: 600;
    }

    .amenities-strip {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-top: 16px;
      flex-wrap: wrap;
    }

    .amenity-strip-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--color-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .pill-group {
      display: flex;
      gap: 7px;
      flex-wrap: wrap;
    }

    .pill-filter {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: var(--radius-full);
      padding: 5px 12px;
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--color-text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);

      .check-mark {
        font-weight: 700;
      }

      &:hover {
        color: var(--color-text-primary);
        border-color: #94a3b8;
        background-color: #f1f5f9;
      }

      &.active {
        background-color: var(--color-brand);
        color: #ffffff;
        border-color: var(--color-brand);
      }

      &:active {
        transform: scale(0.96);
      }
    }

    /* Active Chips */
    .active-chips-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }

    .active-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background-color: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: var(--radius-sm);
      padding: 5px 12px;
      font-size: 0.8125rem;
      color: var(--color-text-secondary);

      strong {
        color: var(--color-text-primary);
      }

      button {
        background: none;
        border: none;
        color: var(--color-text-tertiary);
        font-size: 0.75rem;
        cursor: pointer;
        padding: 0 2px;

        &:hover {
          color: var(--color-danger);
        }
      }
    }

    .reset-btn {
      font-size: 0.75rem;
      padding: 5px 12px;
      font-weight: 600;
    }

    /* Hotels Grid */
    .hotels-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
    }

    .state-box {
      padding: 80px 0;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .state-msg {
      font-size: 0.875rem;
      color: var(--color-text-secondary);
    }

    .empty-state {
      padding: 64px 32px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      max-width: 520px;
      margin: 32px auto;

      .empty-badge {
        font-size: 0.6875rem;
        font-family: monospace;
        font-weight: 700;
        padding: 3px 10px;
        background-color: var(--color-surface-subtle);
        border: 1px solid #e2e8f0;
        border-radius: var(--radius-xs);
        color: var(--color-text-tertiary);
        margin-bottom: 14px;
      }

      h3 {
        font-family: var(--font-sans);
        font-size: 1.125rem;
        font-weight: 600;
        margin-bottom: 6px;
      }

      p {
        font-size: 0.875rem;
        color: var(--color-text-secondary);
      }
    }

    @media (max-width: 768px) {
      .filter-controls {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class HotelListComponent implements OnInit, OnDestroy {
  filterForm!: FormGroup;
  allHotels = signal<Hotel[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  selectedAmenities = signal<string[]>([]);
  activeLocation = signal<string>('');
  checkIn = signal<string>('');
  checkOut = signal<string>('');

  availableAmenities: string[] = ['WiFi', 'Swimming Pool', 'Spa', 'Restaurant', 'Gym', 'Bar', 'Mountain View', 'Lake View', 'Pet-Friendly'];

  private querySub?: Subscription;

  filteredHotels = computed(() => {
    let result = [...this.allHotels()];

    const loc = this.activeLocation().trim().toLowerCase();
    if (loc) {
      result = result.filter(
        h => h.location.toLowerCase().includes(loc) || h.name.toLowerCase().includes(loc)
      );
    }

    const amenities = this.selectedAmenities();
    if (amenities.length > 0) {
      result = result.filter(h =>
        amenities.every(selected =>
          h.amenities.some(a => a.toLowerCase().includes(selected.toLowerCase()))
        )
      );
    }

    const sort = this.filterForm?.get('sortOrder')?.value;
    if (sort === 'asc') {
      result.sort((a, b) => a.pricePerNight - b.pricePerNight);
    } else if (sort === 'desc') {
      result.sort((a, b) => b.pricePerNight - a.pricePerNight);
    }

    return result;
  });

  hasActiveFilters = computed(() => {
    return (
      !!this.activeLocation() ||
      (!!this.checkIn() && !!this.checkOut()) ||
      this.selectedAmenities().length > 0
    );
  });

  constructor(
    private fb: FormBuilder,
    private hotelService: HotelService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.filterForm = this.fb.group({
      location: [''],
      sortOrder: ['none']
    });

    this.querySub = this.route.queryParams.subscribe(params => {
      const loc = params['location'] || '';
      const inDate = params['checkIn'] || '';
      const outDate = params['checkOut'] || '';
      const petFriendly = params['petFriendly'] === 'true';

      this.activeLocation.set(loc);
      this.checkIn.set(inDate);
      this.checkOut.set(outDate);
      this.filterForm.patchValue({ location: loc }, { emitEvent: false });

      if (petFriendly && !this.selectedAmenities().includes('Pet-Friendly')) {
        this.selectedAmenities.set([...this.selectedAmenities(), 'Pet-Friendly']);
      }

      this.fetchHotels(loc, inDate, outDate);
    });
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }

  private fetchHotels(loc: string, inDate: string, outDate: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.hotelService.searchHotels(loc || undefined, inDate || undefined, outDate || undefined).subscribe({
      next: (hotels) => {
        this.allHotels.set(hotels);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to retrieve hotel listings. Please verify server connectivity.');
        this.loading.set(false);
      }
    });
  }

  applySearch(): void {
    const loc = this.filterForm.get('location')?.value?.trim() || '';
    const queryParams: Record<string, string> = {};
    if (loc) queryParams['location'] = loc;
    if (this.checkIn()) queryParams['checkIn'] = this.checkIn();
    if (this.checkOut()) queryParams['checkOut'] = this.checkOut();

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  onSortChange(): void {
    // Handled via computed signal
  }

  toggleAmenity(amenity: string): void {
    const current = this.selectedAmenities();
    if (current.includes(amenity)) {
      this.selectedAmenities.set(current.filter(a => a !== amenity));
    } else {
      this.selectedAmenities.set([...current, amenity]);
    }
  }

  clearLocation(): void {
    this.activeLocation.set('');
    this.filterForm.patchValue({ location: '' });
    this.applySearch();
  }

  clearDates(): void {
    this.checkIn.set('');
    this.checkOut.set('');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { checkIn: null, checkOut: null },
      queryParamsHandling: 'merge'
    });
  }

  clearAllFilters(): void {
    this.activeLocation.set('');
    this.checkIn.set('');
    this.checkOut.set('');
    this.selectedAmenities.set([]);
    this.filterForm.reset({ location: '', sortOrder: 'none' });

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {}
    });
  }
}
