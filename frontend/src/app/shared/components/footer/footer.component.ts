import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-top">
          <div class="brand-column">
            <div class="brand-row">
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
              <span class="brand-title">HotelStay</span>
            </div>
            <p class="brand-description">
              Discover India's finest luxury hotels, heritage palaces, and premium stays. Direct room reservations with real-time room availability.
            </p>
          </div>

          <div class="nav-column">
            <span class="column-title">Quick Links</span>
            <a routerLink="/">Home</a>
            <a routerLink="/hotels">Hotels</a>
            <a routerLink="/manage-booking">Manage Booking</a>
          </div>

          <div class="nav-column">
            <span class="column-title">Support & Concierge</span>
            <span class="contact-item">support&#64;hotelstay.in</span>
            <span class="contact-item">+91 98765 43210</span>
            <span class="contact-sub">24/7 Guest Support</span>
          </div>
        </div>

        <div class="footer-bottom">
          <p class="copyright">&copy; {{ currentYear }} HotelStay. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .site-footer {
      background-color: #0f172a;
      color: #94a3b8;
      border-top: 1px solid #1e293b;
      padding: 56px 0 32px;
      margin-top: 80px;
      font-size: 0.875rem;
    }

    .footer-top {
      display: grid;
      grid-template-columns: 2fr 1fr 1.2fr;
      gap: 48px;
      padding-bottom: 40px;
      border-bottom: 1px solid #1e293b;
    }

    .brand-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
    }

    .brand-icon-box {
      width: 32px;
      height: 32px;
      background-color: var(--color-brand-hover);
      color: #ffffff;
      border: 1px solid #334155;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .brand-title {
      font-family: var(--font-serif);
      font-size: 1.25rem;
      font-weight: 700;
      color: #f8fafc;
      letter-spacing: -0.01em;
    }

    .brand-description {
      color: #94a3b8;
      line-height: 1.6;
      max-width: 420px;
      font-size: 0.8125rem;
    }

    .column-title {
      display: block;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #f1f5f9;
      margin-bottom: 14px;
    }

    .nav-column {
      display: flex;
      flex-direction: column;
      gap: 10px;

      a {
        color: #94a3b8;
        transition: color var(--transition-fast);

        &:hover {
          color: #f8fafc;
        }
      }

      .contact-item {
        color: #e2e8f0;
        font-family: var(--font-sans);
        font-size: 0.8125rem;
      }

      .contact-sub {
        font-size: 0.75rem;
        color: #64748b;
      }
    }

    .footer-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 24px;
    }

    .copyright {
      font-size: 0.75rem;
      color: #64748b;
    }

    @media (max-width: 768px) {
      .footer-top {
        grid-template-columns: 1fr;
        gap: 32px;
      }
    }
  `]
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
