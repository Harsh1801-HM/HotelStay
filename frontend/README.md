# HotelStay — Angular 17 Frontend

This is the frontend application for the **HotelStay Hotel Booking Portal**, built with **Angular 17** (standalone components, Signals, Reactive Forms, and custom SCSS).

## Tech Stack

- **Framework:** Angular 17 (`@angular/core` ^17.3.0)
- **Language:** TypeScript ~5.4.0
- **Styling:** Custom SCSS (no external UI component libraries)
- **Routing:** Angular Router with lazy-loaded standalone components
- **HTTP & Forms:** `HttpClient`, Angular Reactive Forms

## Prerequisites

- **Node.js:** 18+
- **npm:** 9+
- **Backend API:** Running on `http://localhost:8080/api`

## Setup & Commands

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm start
   # or
   npx ng serve
   ```
   The app will be available at `http://localhost:4200/`.

3. **Build for production:**
   ```bash
   npm run build
   # or
   npx ng build
   ```
   Output is generated in `dist/hotel-booking-frontend/`.

4. **Run unit tests:**
   ```bash
   npm test
   ```

## Project Structure

```text
frontend/
├── angular.json
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json
└── src/
    ├── index.html
    ├── main.ts
    ├── styles.scss
    └── app/
        ├── app.component.ts
        ├── app.config.ts
        ├── app.routes.ts
        ├── core/
        │   ├── models/
        │   │   ├── booking.model.ts
        │   │   └── hotel.model.ts
        │   └── services/
        │       ├── booking.service.ts
        │       └── hotel.service.ts
        ├── shared/
        │   ├── components/
        │   │   ├── footer/footer.component.ts
        │   │   ├── hotel-card/hotel-card.component.ts
        │   │   └── navbar/navbar.component.ts
        │   └── pipes/
        │       └── currency-inr.pipe.ts
        └── features/
            ├── hotels/pages/
            │   ├── home/home.component.ts
            │   ├── hotel-list/hotel-list.component.ts
            │   └── hotel-detail/hotel-detail.component.ts
            ├── bookings/pages/
            │   ├── checkout/checkout.component.ts
            │   └── confirmation/confirmation.component.ts
            └── manage-booking/pages/
                └── manage-booking/manage-booking.component.ts
```

## Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | `HomeComponent` | Hero search bar, popular destinations, featured hotels |
| `/hotels` | `HotelListComponent` | Search results, amenity filters, price sorting |
| `/hotels/:id` | `HotelDetailComponent` | Property info, live date availability check |
| `/book/:hotelId` | `CheckoutComponent` | Guest details form and price summary |
| `/booking-confirmation` | `ConfirmationComponent` | Booking reference and confirmation summary |
| `/manage-booking` | `ManageBookingComponent` | Lookup and cancel reservations |
