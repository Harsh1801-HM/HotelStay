import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { HotelService } from '../../../../core/services/hotel.service';

interface CityLocalities {
  city: string;
  localities: string[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-enter">
      <!-- Sticky Search Bar Replacing Navbar on Scroll -->
      @if (isStickySearch()) {
        <div class="sticky-search-header" (click)="$event.stopPropagation()">
          <div class="container sticky-search-inner">
            <form class="search-bar sticky-bar" [formGroup]="searchForm" (ngSubmit)="onSearch()">
              <div class="sb-field sb-location" (click)="stickyLocInput.focus()">
                <input
                  #stickyLocInput
                  type="text"
                  formControlName="location"
                  class="sb-location-input sticky-loc-input"
                  placeholder="Where to? (City, locality, or hotel)"
                  autocomplete="off"
                />
              </div>

              <div class="sb-divider"></div>

              <div class="sb-field sb-date" (click)="stickyCheckInInput.showPicker()">
                <div class="sb-compact-val">
                  {{ checkInDay() }} {{ checkInMonYear() }} &ndash; {{ checkOutDay() }} {{ checkOutMonYear() }}
                </div>
                <input
                  #stickyCheckInInput
                  type="date"
                  formControlName="checkIn"
                  class="sb-hidden-input"
                  [min]="todayStr"
                  (change)="onCheckInChange()"
                />
              </div>

              <div class="sb-divider"></div>

              <div class="sb-field sb-rooms" (click)="toggleGuestsDropdown()">
                <div class="sb-compact-val">
                  {{ roomsCount() }} {{ roomsCount() === 1 ? 'Room' : 'Rooms' }}, {{ adultsCount() }} {{ adultsCount() === 1 ? 'Adult' : 'Adults' }}
                  @if (childrenCount() > 0) {
                    , {{ childrenCount() }} {{ childrenCount() === 1 ? 'Child' : 'Children' }}
                  }
                </div>
              </div>

              <button type="submit" class="sb-search-btn sticky-btn">
                <span>Search</span>
              </button>
            </form>

            @if (guestsDropdownOpen()) {
              <div class="guests-dropdown-panel sticky-guests-panel">
                <div class="gd-row">
                  <div class="gd-label-group">
                    <span class="gd-label">Room</span>
                  </div>
                  <div class="gd-stepper">
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('rooms', -1)" [disabled]="draftRooms() <= 1">−</button>
                    <span class="gd-step-val">{{ draftRooms() }}</span>
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('rooms', 1)" [disabled]="draftRooms() >= 10">+</button>
                  </div>
                </div>
                <div class="gd-row">
                  <div class="gd-label-group">
                    <span class="gd-label">Adults</span>
                  </div>
                  <div class="gd-stepper">
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('adults', -1)" [disabled]="draftAdults() <= 1">−</button>
                    <span class="gd-step-val">{{ draftAdults() }}</span>
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('adults', 1)" [disabled]="draftAdults() >= 20">+</button>
                  </div>
                </div>
                <div class="gd-row">
                  <div class="gd-label-group">
                    <span class="gd-label">Children</span>
                    <span class="gd-sub-label">0 - 17 Years Old</span>
                  </div>
                  <div class="gd-stepper">
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('children', -1)" [disabled]="draftChildren() <= 0">−</button>
                    <span class="gd-step-val">{{ draftChildren() }}</span>
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('children', 1)" [disabled]="draftChildren() >= 10">+</button>
                  </div>
                </div>
                <p class="gd-helper-note">
                  Please provide right number of children along with their right age for best options and prices.
                </p>
                <div class="gd-divider"></div>
                <label class="gd-pet-box" [class.checked]="draftPetFriendly()">
                  <input type="checkbox" [checked]="draftPetFriendly()" (change)="toggleDraftPetFriendly($event)" class="gd-pet-checkbox" />
                  <div class="gd-pet-text">
                    <strong>Are you travelling with pets?</strong>
                    <span>Selecting this option will show only pet-friendly properties.</span>
                  </div>
                </label>
                <div class="gd-footer">
                  <button type="button" class="gd-apply-btn" (click)="applyGuests()">APPLY</button>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Full-Bleed Hero Section with Changing Hotel Backgrounds -->
      <section class="hero-section">
        <!-- Background Image Slides -->
        <div class="hero-bg-layers" aria-hidden="true">
          @for (bgUrl of heroImages(); track bgUrl; let i = $index) {
            <div
              class="hero-bg-slide"
              [class.active]="i === activeBgIndex()"
              [style.background-image]="'url(' + bgUrl + ')'"
            ></div>
          }
          <div class="hero-bg-overlay"></div>
        </div>

        <!-- Top City Navigation Bar with Locality Dropdowns -->
        <div class="city-nav-bar" (click)="$event.stopPropagation()">
          <div class="city-nav-inner">
            <div class="city-nav-list">
              @for (item of cityDirectory; track item.city) {
                <div
                  class="city-nav-item"
                  (mouseenter)="openCityDropdown(item.city)"
                  (mouseleave)="closeCityDropdown()"
                >
                  <button
                    type="button"
                    class="city-nav-btn"
                    [class.active]="activeCityMenu() === item.city"
                    (click)="toggleCityDropdown(item.city)"
                  >
                    <span>{{ item.city }}</span>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>

                  @if (activeCityMenu() === item.city) {
                    <div class="city-dropdown-panel">
                      <div class="city-dropdown-header">Popular Localities in {{ item.city }}</div>
                      <ul class="locality-list">
                        @for (loc of item.localities; track loc) {
                          <li>
                            <button type="button" class="locality-btn" (click)="searchByLocation(loc)">
                              {{ loc }}
                            </button>
                          </li>
                        }
                      </ul>
                      <div class="city-dropdown-footer">
                        <button type="button" class="all-city-btn" (click)="searchByLocation(item.city)">
                          All Hotels in {{ item.city }} →
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }

              <span class="city-nav-sep">|</span>

              <button type="button" class="city-nav-btn all-cities-btn" (click)="viewAllCities()">
                All Cities
              </button>
            </div>
          </div>
        </div>

        <!-- Hero Center Content -->
        <div class="container hero-container">
          <div class="hero-editorial">
            <h1 class="hero-headline">
              Top rated luxury stays across India
            </h1>
          </div>

          <!-- MakeMyTrip-style Search Bar with Rooms & Guests Dropdown -->
          <div class="search-bar-wrap" (click)="$event.stopPropagation()">
            <form class="search-bar" [formGroup]="searchForm" (ngSubmit)="onSearch()">

              <!-- Location Field -->
              <div class="sb-field sb-location" (click)="focusLocation()">
                <div class="sb-label">City, Property Name Or Location</div>
                <input
                  #locationInput
                  id="location"
                  type="text"
                  formControlName="location"
                  class="sb-location-input"
                  placeholder="All Destinations"
                  autocomplete="off"
                />
                <div class="sb-sub-value">India</div>
              </div>

              <div class="sb-divider"></div>

              <!-- Check-In Field -->
              <div class="sb-field sb-date" (click)="checkInInput.showPicker()">
                <div class="sb-label">
                  Check-In
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
                <div class="sb-date-row">
                  <span class="sb-day-num">{{ checkInDay() }}</span>
                  <span class="sb-mon-year">{{ checkInMonYear() }}</span>
                </div>
                <div class="sb-sub-value">{{ checkInDayName() }}</div>
                <input
                  #checkInInput
                  type="date"
                  formControlName="checkIn"
                  class="sb-hidden-input"
                  [min]="todayStr"
                  (change)="onCheckInChange()"
                />
              </div>

              <div class="sb-divider"></div>

              <!-- Check-Out Field -->
              <div class="sb-field sb-date" (click)="checkOutInput.showPicker()">
                <div class="sb-label">
                  Check-Out
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
                <div class="sb-date-row">
                  <span class="sb-day-num">{{ checkOutDay() }}</span>
                  <span class="sb-mon-year">{{ checkOutMonYear() }}</span>
                </div>
                <div class="sb-sub-value">{{ checkOutDayName() }}</div>
                <input
                  #checkOutInput
                  type="date"
                  formControlName="checkOut"
                  class="sb-hidden-input"
                  [min]="minCheckOutStr()"
                />
              </div>

              <div class="sb-divider"></div>

              <!-- Rooms & Guests Field -->
              <div
                class="sb-field sb-rooms"
                [class.active]="guestsDropdownOpen()"
                (click)="toggleGuestsDropdown()"
              >
                <div class="sb-label" [class.active-label]="guestsDropdownOpen()">
                  Rooms &amp; Guests
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
                <div class="sb-rooms-value">
                  <span class="sb-rooms-num">{{ roomsCount() }}</span> {{ roomsCount() === 1 ? 'Room' : 'Rooms' }}
                  &nbsp;<span class="sb-rooms-num">{{ adultsCount() }}</span> {{ adultsCount() === 1 ? 'Adult' : 'Adults' }}
                  @if (childrenCount() > 0) {
                    <span class="sb-children-tag">, {{ childrenCount() }} {{ childrenCount() === 1 ? 'Child' : 'Children' }}</span>
                  }
                </div>
                @if (petFriendly()) {
                  <div class="sb-sub-value pet-tag">Pet-friendly stays</div>
                }
              </div>

              <!-- Search Button -->
              <button type="submit" class="sb-search-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <span>Search</span>
              </button>
            </form>

            <!-- Rooms & Guests Dropdown Panel (matches reference Image 1) -->
            @if (guestsDropdownOpen()) {
              <div class="guests-dropdown-panel">
                <div class="gd-row">
                  <div class="gd-label-group">
                    <span class="gd-label">Room</span>
                  </div>
                  <div class="gd-stepper">
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('rooms', -1)" [disabled]="draftRooms() <= 1">−</button>
                    <span class="gd-step-val">{{ draftRooms() }}</span>
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('rooms', 1)" [disabled]="draftRooms() >= 10">+</button>
                  </div>
                </div>

                <div class="gd-row">
                  <div class="gd-label-group">
                    <span class="gd-label">Adults</span>
                  </div>
                  <div class="gd-stepper">
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('adults', -1)" [disabled]="draftAdults() <= 1">−</button>
                    <span class="gd-step-val">{{ draftAdults() }}</span>
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('adults', 1)" [disabled]="draftAdults() >= 20">+</button>
                  </div>
                </div>

                <div class="gd-row">
                  <div class="gd-label-group">
                    <span class="gd-label">Children</span>
                    <span class="gd-sub-label">0 - 17 Years Old</span>
                  </div>
                  <div class="gd-stepper">
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('children', -1)" [disabled]="draftChildren() <= 0">−</button>
                    <span class="gd-step-val">{{ draftChildren() }}</span>
                    <button type="button" class="gd-step-btn" (click)="adjustDraft('children', 1)" [disabled]="draftChildren() >= 10">+</button>
                  </div>
                </div>

                <p class="gd-helper-note">
                  Please provide right number of children along with their right age for best options and prices.
                </p>

                <div class="gd-divider"></div>

                <label class="gd-pet-box" [class.checked]="draftPetFriendly()">
                  <input
                    type="checkbox"
                    [checked]="draftPetFriendly()"
                    (change)="toggleDraftPetFriendly($event)"
                    class="gd-pet-checkbox"
                  />
                  <div class="gd-pet-text">
                    <strong>Are you travelling with pets?</strong>
                    <span>Selecting this option will show only pet-friendly properties. Please review the pet policies &amp; applicable fees, if any.</span>
                  </div>
                  <div class="gd-paw-icon" aria-hidden="true">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="7" cy="8.5" r="1.8"/>
                      <circle cx="11" cy="6.5" r="1.8"/>
                      <circle cx="15" cy="7.5" r="1.8"/>
                      <circle cx="18" cy="11" r="1.7"/>
                      <path d="M12.5 11.5c-2.6 0-5 2.1-5 4.6 0 1.4 1.1 2.4 2.5 2.4.9 0 1.7-.3 2.5-.3s1.6.3 2.5.3c1.4 0 2.5-1 2.5-2.4 0-2.5-2.4-4.6-5-4.6z"/>
                    </svg>
                  </div>
                </label>

                <div class="gd-footer">
                  <button type="button" class="gd-apply-btn" (click)="applyGuests()">APPLY</button>
                </div>
              </div>
            }

            @if (dateError()) {
              <div class="sb-error">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span>{{ dateError() }}</span>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Second View: Essential Stay Amenities & Highlights -->
      <section class="amenities-showcase-section">
        <div class="container amenities-container">
          <div class="amenities-header">
            <h2><span class="amenities-brand-accent">HotelStay</span>-Serviced Hotels</h2>
            <div class="amenities-trust-row">
              <div class="trust-pill">
                <span class="trust-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    <polyline points="9 12 11 14 15 10"/>
                  </svg>
                </span>
                <span>Professionally managed</span>
              </div>
              <div class="trust-pill">
                <span class="trust-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
                    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
                    <path d="M4 22h16"/>
                    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
                    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
                  </svg>
                </span>
                <span>Standardised experience</span>
              </div>
              <div class="trust-pill">
                <span class="trust-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                    <line x1="7" y1="7" x2="7.01" y2="7"/>
                  </svg>
                </span>
                <span>Great Value</span>
              </div>
            </div>
          </div>

          <div class="amenities-showcase-grid">
            <!-- 1. Free Wi-Fi -->
            <div class="amenity-tile">
              <div class="amenity-art">
                <svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <ellipse cx="60" cy="82" rx="44" ry="8" fill="rgba(0,0,0,0.12)"/>
                  <rect x="20" y="54" width="80" height="24" rx="10" fill="#e5e7eb" stroke="#d1d5db" stroke-width="1.5"/>
                  <rect x="24" y="56" width="72" height="16" rx="7" fill="#18181b" stroke="#ef4444" stroke-width="1.5"/>
                  <path d="M26 30C45 14 75 14 94 30" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
                  <path d="M26 30C45 14 75 14 94 30" stroke="#d4d4d8" stroke-width="2" stroke-linecap="round"/>
                  <path d="M37 42C50 31 70 31 83 42" stroke="#ffffff" stroke-width="7.5" stroke-linecap="round"/>
                  <path d="M37 42C50 31 70 31 83 42" stroke="#d4d4d8" stroke-width="1.5" stroke-linecap="round"/>
                  <path d="M48 53C55 47 65 47 72 53" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
                  <circle cx="60" cy="64" r="5" fill="#ffffff"/>
                  <circle cx="60" cy="64" r="2.2" fill="#ef4444"/>
                </svg>
              </div>
              <span class="amenity-title">Free Wi-Fi</span>
            </div>

            <!-- 2. AC rooms -->
            <div class="amenity-tile">
              <div class="amenity-art">
                <svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <ellipse cx="60" cy="82" rx="44" ry="8" fill="rgba(0,0,0,0.12)"/>
                  <rect x="18" y="58" width="84" height="20" rx="8" fill="#18181b"/>
                  <rect x="20" y="26" width="76" height="34" rx="7" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
                  <rect x="26" y="49" width="54" height="6" rx="2" fill="#27272a"/>
                  <line x1="28" y1="34" x2="72" y2="34" stroke="#e4e4e7" stroke-width="2" stroke-linecap="round"/>
                  <circle cx="86" cy="36" r="2" fill="#ef4444"/>
                  <!-- Remote -->
                  <rect x="84" y="42" width="18" height="30" rx="4" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
                  <rect x="88" y="46" width="10" height="7" rx="1.5" fill="#18181b"/>
                  <circle cx="90" cy="59" r="1.5" fill="#a1a1aa"/>
                  <circle cx="96" cy="59" r="1.5" fill="#a1a1aa"/>
                  <circle cx="90" cy="65" r="1.5" fill="#a1a1aa"/>
                  <circle cx="96" cy="65" r="1.5" fill="#ef4444"/>
                </svg>
              </div>
              <span class="amenity-title">AC rooms</span>
            </div>

            <!-- 3. Clean rooms -->
            <div class="amenity-tile">
              <div class="amenity-art">
                <svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <ellipse cx="60" cy="82" rx="44" ry="8" fill="rgba(0,0,0,0.12)"/>
                  <rect x="18" y="58" width="84" height="20" rx="8" fill="#18181b"/>
                  <!-- Nightstand & Lamp -->
                  <rect x="24" y="44" width="14" height="16" rx="2" fill="#3f3f46"/>
                  <rect x="29" y="34" width="3" height="10" fill="#d4d4d8"/>
                  <polygon points="24,34 37,34 35,24 26,24" fill="#ffffff" stroke="#d4d4d8" stroke-width="1"/>
                  <!-- Bed Headboard & Mattress -->
                  <rect x="42" y="24" width="44" height="26" rx="4" fill="#27272a"/>
                  <rect x="36" y="42" width="56" height="24" rx="5" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
                  <rect x="36" y="54" width="56" height="12" rx="4" fill="#f4f4f5"/>
                  <!-- Pillows -->
                  <rect x="46" y="34" width="16" height="11" rx="3" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>
                  <rect x="66" y="34" width="16" height="11" rx="3" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>
                  <rect x="50" y="37" width="8" height="5" rx="1.5" fill="#ef4444"/>
                  <rect x="70" y="37" width="8" height="5" rx="1.5" fill="#ef4444"/>
                  <!-- Folded towel accent -->
                  <rect x="58" y="50" width="14" height="9" rx="2" fill="#ffffff" stroke="#d4d4d8" stroke-width="1"/>
                  <line x1="65" y1="50" x2="65" y2="59" stroke="#ef4444" stroke-width="2"/>
                </svg>
              </div>
              <span class="amenity-title">Clean rooms</span>
            </div>

            <!-- 4. Essential toiletries -->
            <div class="amenity-tile">
              <div class="amenity-art">
                <svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <ellipse cx="60" cy="82" rx="44" ry="8" fill="rgba(0,0,0,0.12)"/>
                  <rect x="18" y="58" width="84" height="20" rx="8" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
                  <!-- Shampoo Bottle -->
                  <rect x="30" y="26" width="18" height="36" rx="5" fill="#18181b"/>
                  <rect x="35" y="19" width="8" height="7" rx="2" fill="#d4d4d8"/>
                  <rect x="30" y="38" width="18" height="8" fill="#ef4444"/>
                  <!-- Tube -->
                  <polygon points="50,30 62,30 60,58 52,58" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
                  <rect x="53" y="58" width="6" height="4" rx="1" fill="#18181b"/>
                  <!-- Folded Towels -->
                  <rect x="64" y="42" width="32" height="11" rx="5" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
                  <rect x="64" y="52" width="32" height="11" rx="5" fill="#f4f4f5" stroke="#d4d4d8" stroke-width="1.5"/>
                  <!-- Soap bar -->
                  <rect x="38" y="61" width="22" height="10" rx="4" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
                  <circle cx="72" cy="36" r="5" fill="#ef4444"/>
                </svg>
              </div>
              <span class="amenity-title">Essential toiletries</span>
            </div>

            <!-- 5. Helpful staff -->
            <div class="amenity-tile">
              <div class="amenity-art">
                <svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <ellipse cx="60" cy="82" rx="44" ry="8" fill="rgba(0,0,0,0.12)"/>
                  <!-- Desk -->
                  <rect x="16" y="56" width="88" height="22" rx="9" fill="#18181b"/>
                  <rect x="20" y="58" width="80" height="6" rx="3" fill="#3f3f46"/>
                  <!-- Concierge Torso -->
                  <path d="M40 56C40 44 48 40 60 40C72 40 80 44 80 56H40Z" fill="#27272a"/>
                  <polygon points="55,40 65,40 62,54 58,54" fill="#ffffff"/>
                  <polygon points="58,42 62,42 61,55 59,55" fill="#ef4444"/>
                  <!-- Head & Hair -->
                  <circle cx="60" cy="29" r="10" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
                  <path d="M50 27C50 20 55 17 61 17C67 17 70 21 70 26C66 24 56 23 50 27Z" fill="#18181b"/>
                  <!-- Service Bell -->
                  <path d="M82 56C82 50 86 47 90 47C94 47 98 50 98 56H82Z" fill="#d4d4d8" stroke="#a1a1aa" stroke-width="1"/>
                  <circle cx="90" cy="46" r="1.8" fill="#18181b"/>
                  <!-- Keycard -->
                  <rect x="74" y="61" width="14" height="8" rx="1.5" fill="#ef4444"/>
                </svg>
              </div>
              <span class="amenity-title">Helpful staff</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    /* Sticky Search Bar Replacing Navbar on Scroll */
    .sticky-search-header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1050;
      background-color: #ffffff;
      border-bottom: 1px solid #e5e7eb;
      box-shadow: 0 6px 24px -6px rgba(0, 0, 0, 0.12);
      padding: 10px 0;
      animation: slideDownBar 0.2s ease-out;
    }

    @keyframes slideDownBar {
      from {
        transform: translateY(-100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .sticky-search-inner {
      position: relative;
      max-width: 1280px;
    }

    .sticky-bar {
      min-height: 54px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      border: 1px solid #d1d5db;
    }

    .sticky-loc-input {
      font-size: 0.9375rem !important;
      font-weight: 600 !important;
    }

    .sb-compact-val {
      font-size: 0.9375rem;
      font-weight: 600;
      color: #111827;
      white-space: nowrap;
    }

    .sticky-btn {
      flex-direction: row !important;
      padding: 0 28px !important;
      margin: 4px !important;
      font-size: 0.875rem !important;
    }

    .sticky-guests-panel {
      top: calc(100% + 8px);
      right: 120px;
    }

    /* Full-bleed Hero with Changing Background Images */
    .hero-section {
      position: relative;
      width: 100%;
      min-height: 100vh;
      padding-top: 68px;
      display: flex;
      flex-direction: column;
      background-color: #0f172a;
      color: #ffffff;
      overflow: visible;
    }

    .hero-bg-layers {
      position: absolute;
      inset: 0;
      overflow: hidden;
      z-index: 0;
    }

    .hero-bg-slide {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      opacity: 0;
      transform: scale(1.03);
      transition: opacity 1.1s ease-in-out, transform 6s ease-out;

      &.active {
        opacity: 1;
        transform: scale(1);
      }
    }

    .hero-bg-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        rgba(10, 15, 28, 0.72) 0%,
        rgba(15, 23, 42, 0.56) 48%,
        rgba(10, 15, 28, 0.78) 100%
      );
    }

    /* Top City Navigation Bar */
    .city-nav-bar {
      position: relative;
      z-index: 30;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(15, 23, 42, 0.18);
    }

    .city-nav-inner {
      width: 100%;
      padding: 0 28px;
      display: flex;
      align-items: center;
      min-height: 46px;
    }

    .city-nav-list {
      display: flex;
      align-items: center;
      gap: 24px;
      flex-wrap: wrap;
    }

    .city-nav-item {
      position: relative;
    }

    .city-nav-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: transparent;
      border: none;
      color: rgba(255, 255, 255, 0.92);
      font-size: 0.875rem;
      font-weight: 500;
      padding: 12px 2px;
      cursor: pointer;
      transition: color var(--transition-fast);

      &:hover,
      &.active {
        color: #ffffff;
      }
    }

    .city-nav-sep {
      color: rgba(255, 255, 255, 0.35);
      font-size: 0.875rem;
    }

    .city-dropdown-panel {
      position: absolute;
      top: 100%;
      left: 0;
      min-width: 240px;
      background: #ffffff;
      color: #111827;
      border-radius: 6px;
      box-shadow: 0 16px 36px -6px rgba(0, 0, 0, 0.25);
      border: 1px solid #e5e7eb;
      padding: 10px 0;
      z-index: 50;
    }

    .city-dropdown-header {
      font-size: 0.6875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #6b7280;
      padding: 6px 16px 8px;
      border-bottom: 1px solid #f1f5f9;
    }

    .locality-list {
      list-style: none;
      margin: 4px 0;
      padding: 0;
    }

    .locality-btn {
      width: 100%;
      text-align: left;
      background: transparent;
      border: none;
      padding: 8px 16px;
      font-size: 0.875rem;
      color: #1f2937;
      cursor: pointer;
      transition: background var(--transition-fast), color var(--transition-fast);

      &:hover {
        background: #eff6ff;
        color: #1a56db;
      }
    }

    .city-dropdown-footer {
      border-top: 1px solid #f1f5f9;
      padding: 6px 16px 2px;
    }

    .all-city-btn {
      width: 100%;
      text-align: left;
      background: transparent;
      border: none;
      padding: 6px 0;
      font-size: 0.8125rem;
      font-weight: 600;
      color: #1a56db;
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
    }

    /* Hero Content */
    .hero-container {
      position: relative;
      z-index: 20;
      width: 100%;
      max-width: 1320px;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding-top: 48px;
      padding-bottom: 76px;
    }

    .hero-editorial {
      text-align: center;
      max-width: 780px;
      margin: 0 auto 18px;
    }

    .hero-headline {
      font-size: 2.75rem;
      line-height: 1.15;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 0;
      letter-spacing: -0.02em;
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
    }

    /* MakeMyTrip-style Search Bar (Capsule) */
    .search-bar-wrap {
      position: relative;
      margin-top: 0;
      margin-bottom: 12px;
    }

    .search-bar {
      display: flex;
      align-items: stretch;
      background: #ffffff;
      color: #111827;
      border-radius: 9999px;
      box-shadow: 0 16px 40px -8px rgba(0, 0, 0, 0.32);
      overflow: hidden;
      min-height: 82px;
      padding-left: 12px;
    }

    .sb-field {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 10px 20px 10px 18px;
      cursor: pointer;
      position: relative;
      transition: background var(--transition-fast);
      flex: 1;

      &:hover {
        background: #f8fafc;
      }

      &.active {
        background: #eff6ff;
      }
    }

    .sb-location {
      flex: 2;
    }

    .sb-date {
      flex: 1.2;
    }

    .sb-rooms {
      flex: 1.35;
    }

    .sb-divider {
      width: 1px;
      background: #e5e7eb;
      flex-shrink: 0;
      align-self: stretch;
      margin: 12px 0;
    }

    .sb-label {
      font-size: 0.75rem;
      color: #6b7280;
      font-weight: 500;
      margin-bottom: 2px;
      display: flex;
      align-items: center;
      gap: 4px;

      svg {
        color: #1a56db;
      }

      &.active-label {
        color: #1a56db;
        font-weight: 600;
      }
    }

    .sb-location-input {
      border: none;
      outline: none;
      background: transparent;
      font-size: 1.375rem;
      font-weight: 700;
      color: #111827;
      line-height: 1.2;
      width: 100%;
      padding: 0;

      &::placeholder {
        color: #111827;
        opacity: 1;
      }
    }

    .sb-sub-value {
      font-size: 0.75rem;
      color: #6b7280;
      margin-top: 2px;

      &.pet-tag {
        color: #1a56db;
        font-weight: 600;
      }
    }

    .sb-date-row {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }

    .sb-day-num {
      font-size: 1.875rem;
      font-weight: 700;
      color: #111827;
      line-height: 1;
    }

    .sb-mon-year {
      font-size: 0.9375rem;
      font-weight: 700;
      color: #111827;
    }

    .sb-rooms-value {
      font-size: 1rem;
      font-weight: 600;
      color: #111827;
      margin-top: 2px;
    }

    .sb-rooms-num {
      font-size: 1.4375rem;
      font-weight: 700;
      color: #111827;
    }

    .sb-children-tag {
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
    }

    .sb-hidden-input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
      width: 1px;
      height: 1px;
      border: none;
      outline: none;
    }

    .sb-search-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 0 32px;
      margin: 6px;
      border-radius: 9999px;
      background: #1a56db;
      color: #ffffff;
      border: none;
      cursor: pointer;
      font-size: 0.8125rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      flex-shrink: 0;
      transition: background var(--transition-fast);

      &:hover {
        background: #1746b8;
      }
    }

    .sb-error {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 10px;
      padding: 8px 14px;
      background: rgba(254, 226, 226, 0.95);
      border-radius: 6px;
      font-size: 0.8125rem;
      color: #b91c1c;
    }

    /* Rooms & Guests Dropdown Panel */
    .guests-dropdown-panel {
      position: absolute;
      top: calc(100% + 6px);
      right: 110px;
      width: 440px;
      max-width: 100%;
      background: #ffffff;
      color: #111827;
      border-radius: 10px;
      box-shadow: 0 20px 44px -8px rgba(0, 0, 0, 0.28);
      border: 1px solid #e5e7eb;
      padding: 22px 24px 20px;
      z-index: 40;
    }

    .gd-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .gd-label-group {
      display: flex;
      flex-direction: column;
    }

    .gd-label {
      font-size: 0.9375rem;
      font-weight: 700;
      color: #111827;
    }

    .gd-sub-label {
      font-size: 0.75rem;
      color: #6b7280;
    }

    .gd-stepper {
      display: inline-flex;
      align-items: center;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      overflow: hidden;
      background: #ffffff;
    }

    .gd-step-btn {
      width: 34px;
      height: 34px;
      border: none;
      background: #ffffff;
      color: #374151;
      font-size: 1.125rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background var(--transition-fast);

      &:hover:not(:disabled) {
        background: #f3f4f6;
      }

      &:disabled {
        color: #cbd5e1;
        cursor: not-allowed;
      }
    }

    .gd-step-val {
      min-width: 30px;
      text-align: center;
      font-size: 0.9375rem;
      font-weight: 700;
      color: #111827;
    }

    .gd-helper-note {
      font-size: 0.75rem;
      color: #6b7280;
      line-height: 1.45;
      margin-bottom: 14px;
    }

    .gd-divider {
      height: 1px;
      background: #e5e7eb;
      margin-bottom: 14px;
    }

    .gd-pet-box {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      cursor: pointer;
      transition: border-color var(--transition-fast), background var(--transition-fast);

      &.checked {
        border-color: #1a56db;
        background: #eff6ff;
      }
    }

    .gd-pet-checkbox {
      width: 18px;
      height: 18px;
      accent-color: #1a56db;
      flex-shrink: 0;
      cursor: pointer;
    }

    .gd-pet-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1;

      strong {
        font-size: 0.875rem;
        color: #111827;
      }

      span {
        font-size: 0.72rem;
        color: #6b7280;
        line-height: 1.4;
      }
    }

    .gd-paw-icon {
      color: #6b7280;
      flex-shrink: 0;
    }

    .gd-footer {
      display: flex;
      justify-content: flex-end;
      margin-top: 16px;
    }

    .gd-apply-btn {
      background: linear-gradient(90deg, #3b82f6 0%, #1d4ed8 100%);
      color: #ffffff;
      border: none;
      border-radius: 999px;
      padding: 9px 32px;
      font-size: 0.875rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      box-shadow: 0 6px 14px -3px rgba(29, 78, 216, 0.45);

      &:hover {
        filter: brightness(1.06);
      }
    }

    /* Second View: Amenity Showcase Cards */
    .amenities-showcase-section {
      padding: 72px 0 88px;
      background-color: #ffffff;
    }

    .amenities-container {
      max-width: 1320px;
    }

    .amenities-header {
      margin-bottom: 32px;

      h2 {
        font-family: var(--font-sans);
        font-size: 2.25rem;
        font-weight: 800;
        color: #18181b;
        letter-spacing: -0.02em;
        margin-bottom: 18px;
      }
    }

    .amenities-brand-accent {
      color: #ef4444;
    }

    .amenities-trust-row {
      display: flex;
      align-items: center;
      gap: 32px;
      flex-wrap: wrap;
    }

    .trust-pill {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 1rem;
      font-weight: 600;
      color: #18181b;
    }

    .trust-icon {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background-color: #fef2f2;
      color: #ef4444;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .amenities-showcase-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 24px;
    }

    .amenity-tile {
      background-color: #efefef;
      border-radius: 20px;
      padding: 32px 20px 26px;
      min-height: 270px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      transition: transform var(--transition-fast), box-shadow var(--transition-fast);

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 14px 28px -8px rgba(0, 0, 0, 0.14);
      }
    }

    .amenity-art {
      width: 100%;
      max-width: 195px;
      height: 165px;
      display: flex;
      align-items: center;
      justify-content: center;

      svg {
        width: 100%;
        height: 100%;
        display: block;
      }
    }

    .amenity-title {
      font-size: 1.125rem;
      font-weight: 700;
      color: #18181b;
      text-align: center;
    }

    @media (max-width: 1024px) {
      .amenities-showcase-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    @media (max-width: 640px) {
      .amenities-showcase-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 900px) {
      .search-bar {
        flex-direction: column;
        border-radius: 16px;
        padding-left: 0;
      }
      .sb-divider {
        width: auto;
        height: 1px;
        margin: 0 16px;
      }
      .sb-search-btn {
        flex-direction: row;
        padding: 14px 24px;
        gap: 8px;
      }
      .guests-dropdown-panel {
        right: 0;
        left: 0;
        width: auto;
      }
      .hero-headline {
        font-size: 2rem;
      }
    }
  `]
})
export class HomeComponent implements OnInit, OnDestroy {
  @ViewChild('locationInput') locationInputRef!: ElementRef<HTMLInputElement>;

  searchForm!: FormGroup;
  dateError = signal<string | null>(null);

  // City dropdown directory
  readonly cityDirectory: CityLocalities[] = [
    {
      city: 'Mumbai',
      localities: ['Andheri West', 'Andheri East', 'Bandra', 'Bandra Kurla Complex', 'Colaba']
    },
    {
      city: 'Bangalore',
      localities: ['Whitefield', 'Electronic City', 'Koramangala', 'Indiranagar', 'MG Road']
    },
    {
      city: 'Chennai',
      localities: ['T. Nagar', 'Anna Nagar', 'Velachery', 'Adyar', 'OMR']
    },
    {
      city: 'Ahmedabad',
      localities: ['SG Highway', 'Satellite', 'Navrangpura', 'Maninagar', 'Prahlad Nagar']
    },
    {
      city: 'Lucknow',
      localities: ['Gomti Nagar', 'Hazratganj', 'Aliganj', 'Indira Nagar', 'Aminabad']
    }
  ];

  activeCityMenu = signal<string | null>(null);
  isStickySearch = signal<boolean>(false);

  // Rooms & Guests state
  guestsDropdownOpen = signal<boolean>(false);
  roomsCount = signal<number>(1);
  adultsCount = signal<number>(2);
  childrenCount = signal<number>(0);
  petFriendly = signal<boolean>(false);

  draftRooms = signal<number>(1);
  draftAdults = signal<number>(2);
  draftChildren = signal<number>(0);
  draftPetFriendly = signal<boolean>(false);

  // Changing hero background images (existing hotel images)
  heroImages = signal<string[]>([
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1600',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1600',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600',
    'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1600'
  ]);
  activeBgIndex = signal<number>(0);

  readonly todayStr: string = this.getTodayDateString();
  private hotelsSubscription?: Subscription;
  private bgIntervalId?: ReturnType<typeof setInterval>;

  constructor(
    private fb: FormBuilder,
    private hotelService: HotelService,
    private router: Router
  ) {}

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.isStickySearch.set(window.scrollY > 360);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.activeCityMenu.set(null);
    this.guestsDropdownOpen.set(false);
  }

  ngOnInit(): void {
    this.initForm();
    this.loadFeaturedHotels();
    this.bgIntervalId = setInterval(() => {
      const total = this.heroImages().length;
      if (total > 1) {
        this.activeBgIndex.update(idx => (idx + 1) % total);
      }
    }, 5000);
  }

  ngOnDestroy(): void {
    this.hotelsSubscription?.unsubscribe();
    if (this.bgIntervalId) {
      clearInterval(this.bgIntervalId);
    }
  }

  private initForm(): void {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    this.searchForm = this.fb.group({
      location: [''],
      checkIn: [today.toISOString().split('T')[0], Validators.required],
      checkOut: [tomorrow.toISOString().split('T')[0], Validators.required]
    });
  }

  private loadFeaturedHotels(): void {
    this.hotelsSubscription = this.hotelService.getAllHotels().subscribe({
      next: (hotels) => {
        const uniqueUrls = Array.from(
          new Set(hotels.map(h => h.imageUrl).filter((url): url is string => !!url))
        );
        if (uniqueUrls.length > 0) {
          this.heroImages.set(uniqueUrls.map(u => u.replace('w=800', 'w=1600')));
        }
      },
      error: () => {
        // Keep fallback hotel images if backend is offline
      }
    });
  }

  // City top bar dropdown controls
  openCityDropdown(city: string): void {
    this.activeCityMenu.set(city);
  }

  closeCityDropdown(): void {
    this.activeCityMenu.set(null);
  }

  toggleCityDropdown(city: string): void {
    this.activeCityMenu.set(this.activeCityMenu() === city ? null : city);
  }

  // Rooms & Guests dropdown controls
  toggleGuestsDropdown(): void {
    const opening = !this.guestsDropdownOpen();
    if (opening) {
      this.draftRooms.set(this.roomsCount());
      this.draftAdults.set(this.adultsCount());
      this.draftChildren.set(this.childrenCount());
      this.draftPetFriendly.set(this.petFriendly());
    }
    this.guestsDropdownOpen.set(opening);
  }

  adjustDraft(field: 'rooms' | 'adults' | 'children', delta: number): void {
    if (field === 'rooms') {
      this.draftRooms.update(v => Math.min(10, Math.max(1, v + delta)));
    } else if (field === 'adults') {
      this.draftAdults.update(v => Math.min(20, Math.max(1, v + delta)));
    } else {
      this.draftChildren.update(v => Math.min(10, Math.max(0, v + delta)));
    }
  }

  toggleDraftPetFriendly(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.draftPetFriendly.set(input.checked);
  }

  applyGuests(): void {
    this.roomsCount.set(this.draftRooms());
    this.adultsCount.set(this.draftAdults());
    this.childrenCount.set(this.draftChildren());
    this.petFriendly.set(this.draftPetFriendly());
    this.guestsDropdownOpen.set(false);
  }

  // Date display helpers
  checkInDay(): string {
    const v = this.searchForm?.get('checkIn')?.value;
    return v ? new Date(v + 'T00:00:00').getDate().toString() : '--';
  }

  checkInMonYear(): string {
    const v = this.searchForm?.get('checkIn')?.value;
    if (!v) return '';
    const d = new Date(v + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }).replace(' ', "'");
  }

  checkInDayName(): string {
    const v = this.searchForm?.get('checkIn')?.value;
    if (!v) return '';
    return new Date(v + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long' });
  }

  checkOutDay(): string {
    const v = this.searchForm?.get('checkOut')?.value;
    return v ? new Date(v + 'T00:00:00').getDate().toString() : '--';
  }

  checkOutMonYear(): string {
    const v = this.searchForm?.get('checkOut')?.value;
    if (!v) return '';
    const d = new Date(v + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }).replace(' ', "'");
  }

  checkOutDayName(): string {
    const v = this.searchForm?.get('checkOut')?.value;
    if (!v) return '';
    return new Date(v + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long' });
  }

  onCheckInChange(): void {
    const checkIn = this.searchForm.get('checkIn')?.value;
    const checkOut = this.searchForm.get('checkOut')?.value;

    if (checkIn && checkOut && checkOut <= checkIn) {
      const nextDay = new Date(checkIn);
      nextDay.setDate(nextDay.getDate() + 1);
      this.searchForm.patchValue({ checkOut: nextDay.toISOString().split('T')[0] });
    }
  }

  minCheckOutStr(): string {
    const checkIn = this.searchForm?.get('checkIn')?.value;
    if (!checkIn) return this.todayStr;
    const nextDay = new Date(checkIn);
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay.toISOString().split('T')[0];
  }

  onSearch(): void {
    this.dateError.set(null);
    const { location, checkIn, checkOut } = this.searchForm.value;

    if (checkIn && checkOut && checkOut <= checkIn) {
      this.dateError.set('Check-out date must be strictly after check-in date.');
      return;
    }

    const queryParams: Record<string, string> = {};
    if (location?.trim()) queryParams['location'] = location.trim();
    if (checkIn) queryParams['checkIn'] = checkIn;
    if (checkOut) queryParams['checkOut'] = checkOut;
    if (this.petFriendly()) queryParams['petFriendly'] = 'true';

    this.router.navigate(['/hotels'], { queryParams });
  }

  searchByLocation(location: string): void {
    this.activeCityMenu.set(null);
    this.router.navigate(['/hotels'], { queryParams: { location } });
  }

  viewAllCities(): void {
    this.activeCityMenu.set(null);
    this.router.navigate(['/hotels']);
  }

  focusLocation(): void {
    this.locationInputRef?.nativeElement?.focus();
  }

  private getTodayDateString(): string {
    return new Date().toISOString().split('T')[0];
  }
}
