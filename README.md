# HotelStay — Hotel Booking Portal

A full-stack hotel booking application built with **Angular 17**, **Spring Boot 3.2**, and **MySQL 8**. It allows users to browse luxury hotels across Indian destinations, check real-time room availability, make reservations, and manage existing bookings.

---

## Table of Contents

1. [About the Project](#1-about-the-project)
2. [Key Features](#2-key-features)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [Prerequisites](#5-prerequisites)
6. [Installation and Setup](#6-installation-and-setup)
   - [Step 1 — Clone the Repository](#step-1--clone-the-repository)
   - [Step 2 — Configure MySQL](#step-2--configure-mysql)
   - [Step 3 — Start the Backend](#step-3--start-the-backend)
   - [Step 4 — Start the Frontend](#step-4--start-the-frontend)
7. [Environment Variables and Configuration](#7-environment-variables-and-configuration)
8. [Application URLs and API Reference](#8-application-urls-and-api-reference)
9. [Running the Tests](#9-running-the-tests)
10. [Troubleshooting](#10-troubleshooting)
11. [Notes for Evaluators](#11-notes-for-evaluators)
12. [Author](#12-author)

---

## 1. About the Project

HotelStay is a demonstration of full-stack engineering fundamentals: relational schema design, pessimistic locking to prevent double bookings, server-side financial calculations, and a clean Angular UI.

The backend exposes a REST API (Spring Boot) and the frontend communicates with it over HTTP from the browser. All data is persisted in MySQL. The database schema and seed data are managed automatically by **Flyway** — there are no manual SQL scripts to run.

---

## 2. Key Features

- **Hotel browsing and search** — Filter properties by destination and date range.
- **Real-time room availability** — The API dynamically counts confirmed overlapping bookings and subtracts them from total inventory.
- **Pessimistic locking** — Room rows are locked at the database level during booking creation (`PESSIMISTIC_WRITE`) to eliminate race conditions.
- **Server-side pricing** — Total cost is calculated as `nights × price_per_night` on the backend using `BigDecimal`, then saved as a snapshot in the booking record.
- **Unique booking references** — Each booking receives a reference in the format `HB` + 8 alphanumeric characters (e.g. `HBAB12CD34`).
- **Booking management** — Guests can retrieve or cancel a booking using their reference number and email address.
- **Alternative hotel suggestions** — When a chosen hotel has no availability for the selected dates, the API returns other hotels that do have rooms open for those exact dates.
- **Automated database migrations** — Flyway runs on startup and creates all tables and seeds initial data, so setup is a one-step process.

---

## 3. Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Backend | Java / Spring Boot | Java 17 / Spring Boot 3.2.5 |
| ORM | Spring Data JPA / Hibernate | 6.x (via Spring Boot 3.2) |
| Database | MySQL | 8.x |
| Migrations | Flyway | 9.x (via Spring Boot 3.2) |
| Utilities | Lombok | 1.18.36 |
| Frontend | Angular | 17.x |
| Frontend styles | SCSS | — |
| Testing | JUnit 5 / Mockito / MockMvc | 5.x / 5.14.2 |
| Build tool (backend) | Apache Maven | 3.9+ |
| Package manager (frontend) | npm | 9+ |

---

## 4. Project Structure

```
Hotel/
├── backend/                        # Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/hotelbooking/
│   │   │   │   ├── config/         # CORS configuration
│   │   │   │   ├── controller/     # REST controllers (Hotel, Booking)
│   │   │   │   ├── dto/            # Request and response DTOs
│   │   │   │   ├── entity/         # JPA entities (Hotel, Room, Booking)
│   │   │   │   ├── exception/      # Custom exceptions and global handler
│   │   │   │   ├── repository/     # Spring Data JPA repositories
│   │   │   │   ├── service/        # Business logic (Hotel, Booking)
│   │   │   │   └── util/           # BookingReferenceGenerator
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       └── db/migration/
│   │   │           ├── V1__create_tables.sql     # DDL — creates hotel, room, booking tables
│   │   │           └── V2__insert_sample_data.sql # Seeds 5 hotels and their rooms
│   │   └── test/                   # JUnit 5 tests (service + controller)
│   └── pom.xml
│
├── frontend/                       # Angular 17 standalone application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── models/         # TypeScript interfaces (Hotel, Booking)
│   │   │   │   └── services/       # HTTP services (HotelService, BookingService)
│   │   │   ├── features/
│   │   │   │   ├── hotels/         # Home page, Hotel list, Hotel detail
│   │   │   │   ├── bookings/       # Checkout and confirmation pages
│   │   │   │   └── manage-booking/ # Booking lookup and cancellation
│   │   │   └── shared/
│   │   │       ├── components/     # Navbar, Footer, HotelCard
│   │   │       └── pipes/          # CurrencyInr pipe
│   │   └── styles.scss
│   └── package.json
│
├── .env.example                    # Reference for required environment values
└── README.md
```

---

## 5. Prerequisites

Install the following on your machine before you start. You can verify each with the commands shown.

| Software | Minimum version | Verify with |
|---|---|---|
| Java JDK | 17 | `java -version` |
| Apache Maven | 3.9 | `mvn -version` |
| Node.js | 18 | `node -v` |
| npm | 9 | `npm -v` |
| MySQL Server | 8.0 | `mysql --version` |
| Git | any | `git --version` |

> **Note on Maven Wrapper:** This project does **not** include a Maven Wrapper (`mvnw`). You must have Maven installed on your system and available on your `PATH`.

---

## 6. Installation and Setup

You will need **three terminal windows** in total — one for MySQL verification, one for the backend, and one for the frontend. Each section below is clearly labeled.

---

### Step 1 — Clone the Repository

Open any terminal and clone the project:

```bash
git clone <your-repository-url>
cd Hotel
```

---

### Step 2 — Configure MySQL

> **Terminal: MySQL**

Make sure your MySQL server is running, then log in and create the database:

```sql
-- Log in to MySQL
mysql -u root -p

-- Once inside the MySQL prompt, run:
CREATE DATABASE hotel_booking_db;
EXIT;
```

That is the only manual database step required. Flyway will create all tables and insert sample data automatically when the backend starts.

#### Update the database credentials in `application.properties`

Open `backend/src/main/resources/application.properties` and update the username and password to match your local MySQL setup:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hotel_booking_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

> **Important:** Do not commit real credentials to your repository. The `.env.example` file at the project root documents the required values for reference.

---

### Step 3 — Start the Backend

> **Terminal: Backend** — keep this terminal running

Navigate to the `backend` folder and start the Spring Boot application:

```bash
cd backend
mvn spring-boot:run
```

**What happens on first startup:**

1. Maven downloads all dependencies (internet required on first run only).
2. Spring Boot connects to MySQL.
3. Flyway runs `V1__create_tables.sql` — creates the `hotel`, `room`, and `booking` tables.
4. Flyway runs `V2__insert_sample_data.sql` — seeds 5 hotels and their rooms.
5. The API server starts and listens on port `8080`.

**Verify it is running:**

Open a browser or use `curl` and check:
```
http://localhost:8080/api/hotels
```
You should see a JSON array containing 5 hotel objects.

---

### Step 4 — Start the Frontend

> **Terminal: Frontend** — open a new terminal, keep this one running too

Navigate to the `frontend` folder, install dependencies, then start the dev server:

```bash
cd frontend
npm install
npm start
```

**Verify it is running:**

Open your browser and go to:
```
http://localhost:4200
```
The home page should load, display the search form, and show the featured hotels pulled from the backend API.

---

## 7. Environment Variables and Configuration

The `.env.example` file at the project root documents the variables needed. These are **not** loaded automatically — they serve as a reference. The actual configuration lives in `application.properties`.

| Variable | Where to set it | Default value |
|---|---|---|
| `DB_HOST` | `application.properties` → datasource URL | `localhost` |
| `DB_PORT` | `application.properties` → datasource URL | `3306` |
| `DB_NAME` | `application.properties` → datasource URL | `hotel_booking_db` |
| `DB_USERNAME` | `application.properties` | `root` |
| `DB_PASSWORD` | `application.properties` | *(set your own)* |
| Backend port | `application.properties` → `server.port` | `8080` |
| Frontend port | Angular CLI default | `4200` |

The Angular frontend has the backend base URL hardcoded in the two service files:

- `frontend/src/app/core/services/hotel.service.ts`
- `frontend/src/app/core/services/booking.service.ts`

```typescript
private baseUrl = 'http://localhost:8080/api';
```

If you change the backend port, update this value in both service files.

**CORS:** The backend allows requests only from `http://localhost:4200`. If you change the Angular port, update `CorsConfig.java` and both controller `@CrossOrigin` annotations accordingly.

---

## 8. Application URLs and API Reference

### Frontend Pages

| Page | URL |
|---|---|
| Home / Search | `http://localhost:4200/` |
| Hotel listing | `http://localhost:4200/hotels` |
| Hotel detail | `http://localhost:4200/hotels/:id` |
| Checkout / Booking form | `http://localhost:4200/book/:hotelId` |
| Booking confirmation | `http://localhost:4200/booking-confirmation` |
| Manage booking | `http://localhost:4200/manage-booking` |

### Backend API Endpoints

Base URL: `http://localhost:8080`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/hotels` | Returns all hotels |
| `GET` | `/api/hotels/search?location=&checkIn=&checkOut=` | Search hotels by location and/or date range |
| `GET` | `/api/hotels/{id}` | Returns a single hotel by ID |
| `GET` | `/api/hotels/{id}/availability?checkIn=&checkOut=` | Returns live room availability and estimated total for a date range |
| `GET` | `/api/hotels/{id}/alternatives?checkIn=&checkOut=` | Returns other hotels with available rooms for the same dates |
| `POST` | `/api/bookings` | Creates a confirmed booking |
| `GET` | `/api/bookings/{reference}?email=` | Retrieves a booking by reference and guest email |
| `PUT` | `/api/bookings/{reference}/cancel?email=` | Cancels a booking by reference and guest email |

**Date format:** `YYYY-MM-DD` (ISO 8601). For example: `checkIn=2025-12-20&checkOut=2025-12-23`.

**Sample `POST /api/bookings` request body:**

```json
{
  "roomId": 1,
  "guestName": "Aarav Sharma",
  "guestEmail": "aarav@example.com",
  "checkIn": "2025-12-20",
  "checkOut": "2025-12-23"
}
```

**Sample `POST /api/bookings` response:**

```json
{
  "id": 1,
  "bookingReference": "HBAB12CD34",
  "hotelName": "The Taj Mahal Palace",
  "roomType": "Deluxe Sea View",
  "guestName": "Aarav Sharma",
  "guestEmail": "aarav@example.com",
  "checkIn": "2025-12-20",
  "checkOut": "2025-12-23",
  "pricePerNight": 15000.00,
  "totalAmount": 45000.00,
  "numberOfNights": 3,
  "status": "CONFIRMED",
  "createdAt": "2025-11-26T12:00:00"
}
```

### Seeded Hotels and Rooms

The following data is inserted automatically on first startup (`V2__insert_sample_data.sql`):

| Hotel | Location | Room Type | Price/Night | Total Rooms |
|---|---|---|---|---|
| The Taj Mahal Palace | Mumbai | Deluxe Sea View | ₹15,000 | 8 |
| The Leela Palace | New Delhi | Royal Suite | ₹22,000 | 5 |
| ITC Grand Chola | Chennai | Grand Luxury Room | ₹9,500 | 12 |
| Wildflower Hall | Shimla | Cedar Suite | ₹18,000 | 6 |
| Taj Lake Palace | Udaipur | Lake View Room | ₹25,000 | 4 |

---

## 9. Running the Tests

The backend includes 13 automated tests across three test classes. To run them:

```bash
cd backend
mvn test
```

| Test class | What it covers |
|---|---|
| `BookingServiceTest` | Successful booking creation, past check-in validation, check-out before check-in, no availability, cancel, cancel-already-cancelled |
| `HotelServiceTest` | Hotel retrieval and search logic |
| `BookingControllerTest` | HTTP status codes and JSON response shapes via MockMvc |

---

## 10. Troubleshooting

**Backend fails to start with `Access denied for user 'root'@'localhost'`**

The password in `application.properties` does not match your MySQL root password. Update `spring.datasource.password` to the correct value.

---

**Backend fails with `Communications link failure`**

MySQL is not running. Start it via your system services, MySQL Workbench, or:
- **Windows:** Open Services → find "MySQL80" → Start
- **macOS:** `brew services start mysql`
- **Linux:** `sudo systemctl start mysql`

---

**Backend fails with `Unknown database 'hotel_booking_db'`**

You have not created the database yet. Log in to MySQL and run `CREATE DATABASE hotel_booking_db;`.

---

**Backend fails with `Unsupported class file major version`**

Maven is using an older JDK (e.g. Java 11 or 8). Make sure `JAVA_HOME` points to a Java 17 installation and that `java -version` returns 17 or higher.

---

**Frontend shows "Unable to load hotels. Please make sure the backend server is running."**

The Angular app cannot reach `http://localhost:8080/api/hotels`. Confirm the backend is running and showing a healthy startup log in its terminal.

---

**`npm install` fails with EACCES or permission errors (macOS/Linux)**

Do not run `npm install` with `sudo`. Fix npm's permissions or use a Node version manager such as `nvm`.

---

**Port 4200 or 8080 is already in use**

Another process is using that port. Either stop the conflicting process or change the port:
- Backend: set `server.port=8081` in `application.properties`
- Frontend: run `npm start -- --port 4201` and update `baseUrl` in both Angular services and the CORS configuration accordingly

---

## 11. Notes for Evaluators

- **No manual SQL import is needed.** Flyway handles everything automatically on first backend startup.
- **Data persistence:** Because the application uses `spring.jpa.hibernate.ddl-auto=validate`, Hibernate does not touch the schema after Flyway has applied it. Your data persists across restarts.
- **Concurrency safety:** Room availability is checked inside a `@Transactional` method with `PESSIMISTIC_WRITE` row-level locking, preventing double bookings under concurrent requests.
- **Pricing integrity:** The `total_amount` and `price_per_night_snapshot` are calculated and saved by the backend at booking time. The frontend never sends a price in the booking request.
- **Booking references:** References are generated as `HB` + 8 random alphanumeric characters and are guaranteed to be unique before being saved.
- **Alternative suggestions:** If a hotel has zero available rooms for a date range, `GET /api/hotels/{id}/alternatives` returns other hotels in the system that do have rooms available for those exact dates.
- **No authentication layer:** This application does not implement user authentication. Bookings are retrieved and cancelled using a booking reference + email pair.

---

## 12. Author

Developed as a Full Stack Development technical assignment.

Built with Angular 17, Spring Boot 3.2, and MySQL 8. Developed with Antigravity agentic pair programming assistance in accordance with the assignment guidelines. All architectural decisions, transactional boundaries, and business logic were reviewed and verified by the author.
