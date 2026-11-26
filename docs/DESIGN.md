# DESIGN.md — Hotel Booking Portal

> Architectural design write-up adhering strictly to the **Thomas Cook Full Stack Development Interview Assignment** specifications.

---

## 1. System Architecture

The application adopts a decoupled client-server architecture with strict separation of concerns across presentation, service orchestration, persistence, and database layers:

```
┌────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                          │
│                                                                │
│   ┌──────────────────────────────────────────────────────┐    │
│   │               Angular 17 SPA (port 4200)             │    │
│   │                                                      │    │
│   │  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │    │
│   │  │  Hotels  │  │Bookings  │  │  Shared / Core    │  │    │
│   │  │  Module  │  │  Module  │  │  (HTTP, Models)   │  │    │
│   │  └────┬─────┘  └────┬─────┘  └────────┬──────────┘  │    │
│   │       │             │                  │             │    │
│   │       └─────────────┴──────────────────┘             │    │
│   │                     │  HttpClient (JSON REST)        │    │
│   └─────────────────────┼──────────────────────────────-─┘    │
└─────────────────────────┼──────────────────────────────────────┘
                          │ HTTP REST (CORS: 4200)
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Spring Boot 3.2.5 (port 8080)                  │
│                                                                 │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────────┐  │
│  │  REST          │  │  Service       │  │  Repository      │  │
│  │  Controllers   │──▶  Layer        │──▶  (Spring Data    │  │
│  │  (HTTP / DTOs) │  │  (@Transactional)  │   JPA/Hibernate) │  │
│  └────────────────┘  └────────────────┘  └────────┬─────────┘  │
│                                                   │            │
│  ┌──────────────────────────────────────────────┐ │            │
│  │  Cross-Cutting Concerns                      │ │            │
│  │  • GlobalExceptionHandler (@ControllerAdvice)│ │            │
│  │  • BookingReferenceGenerator (Secure Random) │ │            │
│  │  • Flyway Database Migrations (V1, V2)       │ │            │
│  └──────────────────────────────────────────────┘ │            │
└───────────────────────────────────────────────────┼────────────┘
                                                    │ JDBC
                                                    ▼
                                    ┌───────────────────────────┐
                                    │      MySQL 8 Database     │
                                    │      hotel_booking_db     │
                                    │                           │
                                    │  ┌──────┐  ┌──────┐       │
                                    │  │hotel │  │ room │       │
                                    │  └──────┘  └──────┘       │
                                    │       ┌──────────┐        │
                                    │       │ booking  │        │
                                    │       └──────────┘        │
                                    └───────────────────────────┘
```

---

## 2. Database Design & Relational Constraints

The database is normalized to 3NF and managed via versioned **Flyway** migrations:

### Tables & Relationships
1. **`hotel`**: Master entity containing property name, location, textual description, comma-separated amenities, and imagery.
2. **`room`**: Subordinate entity (`hotel_id` FK $\rightarrow$ `hotel.id` with `ON DELETE CASCADE`), storing `room_type`, `price_per_night` (`DECIMAL(10,2)`), and total room inventory (`total_rooms`).
3. **`booking`**: Operational reservation record linked to `room` (`room_id` FK).

### Key Constraints & Indexes
- **`UNIQUE (booking_reference)`**: Guarantees globally distinct booking references (`HB` + 8 alphanumeric characters).
- **`price_per_night_snapshot`**: Stores the exact room rate at booking time in `DECIMAL(10,2)`, ensuring historical audit integrity even if room rates change later.
- **`INDEX idx_booking_room_dates (room_id, check_in, check_out)`**: Accelerates overlapping availability queries.
- **`INDEX idx_hotel_location (location)`**: Speeds up location-based search filtering.

---

## 3. API Design & Endpoints

| HTTP Method | Endpoint | Request Payload / Params | Response | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/hotels` | None | `200 OK` [List of `HotelDto`] | Browse all properties with preview availability |
| `GET` | `/api/hotels/search` | `location`, `checkIn`, `checkOut` | `200 OK` [List of `HotelDto`] | Filter hotels by destination and date range |
| `GET` | `/api/hotels/{id}` | Path variable `id` | `200 OK` [`HotelDto`] or `404 Not Found` | Retrieve property details and room category |
| `GET` | `/api/hotels/{id}/availability` | `checkIn`, `checkOut` | `200 OK` [`RoomAvailabilityDto`] | Query live remaining room capacity & calculated total |
| `GET` | `/api/hotels/{id}/alternatives` | `checkIn`, `checkOut` | `200 OK` [List of `HotelDto`] | **Surprise Feature**: Alternative stays on same dates |
| `POST` | `/api/bookings` | `BookingRequest` (name, email, dates, roomId) | `201 Created` [`BookingResponse`] | Create booking with pessimistic lock |
| `GET` | `/api/bookings/{ref}` | `email` query param | `200 OK` [`BookingResponse`] or `404` | Retrieve reservation details |
| `PUT` | `/api/bookings/{ref}/cancel`| `email` query param | `200 OK` [`BookingResponse`] | Transactionally cancel booking and release inventory |

---

## 4. Booking Logic & Invariants

1. **Date Validation**:
   - `check_in` cannot be in the past (`checkIn >= LocalDate.now()`).
   - `check_out` must be strictly after `check_in` (`checkOut > checkIn`). Same-day check-in/check-out is rejected.
   - Stay duration is calculated using `java.time.temporal.ChronoUnit.DAYS.between(checkIn, checkOut)`.
2. **Availability Calculation (Exclusive Checkout)**:
   A booking overlaps with requested dates if and only if:
   $$\text{existingCheckIn} < \text{requestedCheckOut} \quad\text{AND}\quad \text{existingCheckOut} > \text{requestedCheckIn}$$
   $$\text{Available Rooms} = \text{Total Rooms} - \sum \text{Overlapping Confirmed Bookings}$$
3. **Cancelled Booking Handling**:
   - Cancelled bookings (`status = 'CANCELLED'`) are strictly excluded from the overlap query, immediately releasing inventory.
   - Repeated cancellation attempts throw `InvalidBookingException` (`400 Bad Request`), preventing double inventory release.
4. **Authoritative Server Pricing**:
   - Total amount is computed exclusively on the backend:
     $$\text{Total Amount} = \text{Price Per Night} \times \text{Number of Nights}$$
   - Uses `java.math.BigDecimal` for zero rounding errors. Client-side amounts are treated purely as UI estimates.

---

## 5. Design Decisions & Trade-Offs

- **Standalone Angular Components vs NgModules**: Used Angular 17 standalone components and functional routing for minimal bundle size and clean tree-shaking.
- **Signals + RxJS**: Used Angular `signal()` for reactive UI states (selected amenities, loading spinners) and RxJS `Observable` for HTTP communications.
- **CSS / Custom SCSS vs Component Libraries**: Hand-crafted SCSS without heavy Bootstrap/Material dependencies, allowing full control over spacing, contrast, and mathematical border radiuses.
- **Snapshot Pricing**: Decided to snapshot room prices directly on the `booking` row rather than referencing historical room tables, keeping the schema clean and performant.

---

## 6. Handling Simultaneous Bookings (Concurrency Protection)

### Scenario
Two users attempt to book the last available room in a hotel for overlapping dates at the exact same millisecond.

### Implementation Strategy
1. **Database-Level Pessimistic Locking**:
   - In `RoomRepository.java`:
     ```java
     @Lock(LockModeType.PESSIMISTIC_WRITE)
     @Query("SELECT r FROM Room r WHERE r.id = :id")
     Optional<Room> findByIdWithLock(@Param("id") Long id);
     ```
2. **Transaction Isolation**:
   - `BookingService.createBooking` is annotated with `@Transactional`.
   - When User A's transaction reads the `Room` row, MySQL issues an exclusive `SELECT ... FOR UPDATE` lock on that specific row.
   - User B's transaction must wait until User A commits or rolls back.
3. **Verification Under Lock**:
   - While holding the lock, the system recalculates overlapping confirmed bookings.
   - If `availableRooms > 0`, the booking is persisted with `status = 'CONFIRMED'`.
   - User B's transaction then executes, finds `availableRooms == 0`, and immediately throws `RoomNotAvailableException` mapped to **HTTP 409 Conflict**.
   - No overbooking is physically possible.

---

## 7. Surprise Feature: "Nearby Available Stays on Your Exact Dates"

### What the Feature Does
When a guest searches for a hotel and discovers that it is fully booked (`0 Rooms Available`) for their chosen travel dates, the application avoids presenting a dead-end. Instead, it triggers the `/api/hotels/{id}/alternatives` endpoint to discover other premier properties that **have verified available rooms for those exact same travel dates**. The guest sees the alternative properties with their nightly rates and can click **"Switch Hotel →"** to transfer their dates in one click.

### Why We Chose It
Real travelers have fixed flight bookings, work leaves, or event schedules—they cannot easily change their vacation dates when a hotel is sold out. Rather than losing the customer, this feature protects the traveler's schedule and preserves commercial booking conversion.

### How It Was Implemented
- **Backend**: `HotelService.getAlternativeHotels()` filters all other hotels, evaluates date overlap constraints, and returns properties where `availableRooms > 0`.
- **Frontend**: The `HotelDetailComponent` detects `avail.availableRooms === 0` and renders an interactive **"Available Stays on Your Exact Dates"** recommendation card allowing 1-click hotel switching.

---

## 8. Limitations & Future Improvements

1. **Payment Gateway**: Currently, reservation confirmation is immediate. In production, an integrated payment gateway (Stripe/Razorpay) with webhook confirmation would precede the final `CONFIRMED` state.
2. **User Authentication & Multi-Room Bookings**: The current system supports single-room bookings per transaction. Future extensions could add user accounts, loyalty points, and multi-room cart selections.
3. **Redis Caching**: Property catalog queries could be cached in Redis with cache eviction triggered by inventory change events.
