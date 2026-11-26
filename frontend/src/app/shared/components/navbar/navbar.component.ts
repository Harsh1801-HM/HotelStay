import { Component, HostListener, OnDestroy, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <header
      class="site-header"
      [class.transparent-mode]="isHomeRoute() && !isScrolled()"
      [class.fixed-mode]="isHomeRoute()"
      [class.scrolled]="isScrolled()"
      [class.hidden-on-scroll]="isHomeRoute() && isPastHero()"
    >
      <div class="nav-container">
        <!-- Left Corner: HotelStay Logo -->
        <a routerLink="/" class="brand-link">
          <div class="brand-icon-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 21h18"/>
              <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/>
              <path d="M9 9h1"/>
              <path d="M9 13h1"/>
              <path d="M9 17h1"/>
              <path d="M14 9h1"/>
              <path d="M14 13h1"/>
              <path d="M14 17h1"/>
            </svg>
          </div>
          <div class="brand-text-group">
            <span class="brand-name">HotelStay</span>
            <span class="brand-sub">LUXURY RESIDENCES</span>
          </div>
        </a>

        <!-- Center Nav -->
        <nav class="nav-menu" [class.open]="menuOpen()">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" (click)="closeMenu()">
            Discover
          </a>
          <a routerLink="/hotels" routerLinkActive="active" (click)="closeMenu()">
            Browse Hotels
          </a>
        </nav>

        <!-- Right Corner: Manage Booking (Capsule) -->
        <div class="nav-actions">
          <a routerLink="/manage-booking" class="manage-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
            Manage Booking
          </a>
          <button class="mobile-toggle" (click)="toggleMenu()" [attr.aria-expanded]="menuOpen()" aria-label="Toggle navigation">
            <span class="bar"></span>
            <span class="bar"></span>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .site-header {
      position: sticky;
      top: 0;
      z-index: 1000;
      background-color: #0f172a;
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      transition: background-color var(--transition-fast), box-shadow var(--transition-fast), border-color var(--transition-fast), transform 0.22s ease, opacity 0.22s ease;
    }

    .site-header.hidden-on-scroll {
      transform: translateY(-100%);
      opacity: 0;
      pointer-events: none;
    }

    .site-header.fixed-mode {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
    }

    .site-header.transparent-mode {
      background: linear-gradient(180deg, rgba(10, 15, 28, 0.55) 0%, rgba(10, 15, 28, 0) 100%);
      border-bottom-color: transparent;
      box-shadow: none;
    }

    .site-header.scrolled {
      background-color: rgba(15, 23, 42, 0.94);
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
    }

    .nav-container {
      width: 100%;
      padding: 0 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 68px;
    }

    .brand-link {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .brand-icon-box {
      width: 32px;
      height: 32px;
      background-color: rgba(255, 255, 255, 0.14);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .brand-text-group {
      display: flex;
      flex-direction: column;
    }

    .brand-name {
      font-family: var(--font-serif);
      font-size: 1.35rem;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: -0.015em;
      line-height: 1.1;
    }

    .brand-sub {
      font-size: 0.625rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      color: rgba(255, 255, 255, 0.65);
    }

    .nav-menu {
      display: flex;
      align-items: center;
      gap: 32px;
    }

    .nav-menu a {
      font-size: 0.875rem;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.78);
      transition: color var(--transition-fast);
      position: relative;
      padding: 8px 0;

      &:hover {
        color: #ffffff;
      }

      &.active {
        color: #ffffff;
        font-weight: 600;

        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 2px;
          background-color: #ffffff;
          border-radius: 1px;
        }
      }
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .manage-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9375rem;
      font-weight: 600;
      padding: 10px 22px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.35);
      background-color: rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(8px);
      color: #ffffff;
      transition: background-color var(--transition-fast), border-color var(--transition-fast);

      &:hover {
        background-color: rgba(255, 255, 255, 0.22);
        border-color: rgba(255, 255, 255, 0.55);
      }
    }

    .mobile-toggle {
      display: none;
      flex-direction: column;
      justify-content: center;
      gap: 5px;
      width: 36px;
      height: 36px;
      background: none;
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: var(--radius-sm);
      padding: 8px;
      cursor: pointer;

      .bar {
        display: block;
        width: 100%;
        height: 1.5px;
        background-color: #ffffff;
        border-radius: 1px;
      }
    }

    @media (max-width: 768px) {
      .nav-container {
        padding: 0 16px;
      }

      .mobile-toggle {
        display: flex;
      }

      .manage-btn {
        display: none;
      }

      .nav-menu {
        display: none;
        position: absolute;
        top: 68px;
        left: 0;
        right: 0;
        background-color: #0f172a;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
        flex-direction: column;
        align-items: flex-start;
        padding: 16px 24px;
        gap: 12px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);

        &.open {
          display: flex;
        }

        a {
          width: 100%;
          padding: 8px 0;
        }
      }
    }
  `]
})
export class NavbarComponent implements OnDestroy {
  isScrolled = signal(false);
  isPastHero = signal(false);
  menuOpen = signal(false);
  isHomeRoute = signal(true);
  private routerSub: Subscription;

  constructor(private router: Router) {
    this.isHomeRoute.set(this.router.url === '/' || this.router.url === '');
    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => {
        this.isHomeRoute.set(e.urlAfterRedirects === '/' || e.urlAfterRedirects === '');
      });
  }

  ngOnDestroy(): void {
    this.routerSub.unsubscribe();
  }

  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled.set(window.scrollY > 10);
    this.isPastHero.set(window.scrollY > 360);
  }

  toggleMenu() {
    this.menuOpen.update(v => !v);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }
}
