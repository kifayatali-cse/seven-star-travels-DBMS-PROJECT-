# Seven Star Travels - Management Portal

A full-stack web-based management system designed for **Seven Star Travels** (Dhobiwan, Kunzer, Baramulla) to help non-technical staff manage customer registrations, service bookings (flights, visas, Umrah/Hajj packages, passport applications), active pending work queries, and real-time revenue analytics.

---

## Key Features

* **Customer Operations:** Search existing customers by phone number or register new customer profiles with passport numbers and contact details.
* **Service Booking Management:** Log completed bookings for domestic/international flights, visa applications, religious packages, and passport services with custom payment amounts.
* **Pending Work Tracking:** Log operational tasks (e.g., passport form submissions, visa punching status) and toggle status between `Pending` and `Settled`.
* **Automated Data Cascade:** Foreign key constraints with `ON DELETE CASCADE` ensure deleting a customer automatically cleans up linked bookings and pending tasks.
* **Monthly Revenue Analytics:** View total bookings sold and total revenue generated grouped by service type for the current month.
* **Staff-Friendly Interface:** Clean single-page dashboard designed for non-technical office staff.

---

## Tech Stack

* **Frontend:** HTML5, CSS3, JavaScript (Fetch API)
* **Backend:** Node.js, Express.js
* **Database:** MySQL
* **Development Environment:** Visual Studio Code

---

## Database Architecture

The database `seven_stars_travels_db` consists of four main tables:

1. `customers` — Stores primary contact details, email, and passport numbers.
2. `services` — Master table defining standard service offerings (Domestic Flights, International Flights, Visa Services, Religious Packages, Passport Services).
3. `bookings` — Records completed service sales linked to customers via foreign keys.
4. `queries_and_tasks` — Tracks active task statuses (`Pending` vs. `Settled`) for customer queries.

---

## Getting Started

### Prerequisites

* Node.js (v14+ installed)
* MySQL Server & MySQL Workbench / Command Line Client
* Visual Studio Code

### 1. Database Setup

Open MySQL Command Line or MySQL Workbench and run the initial setup script:

```sql
CREATE DATABASE IF NOT EXISTS seven_stars_travels_db;
USE seven_stars_travels_db;

CREATE TABLE IF NOT EXISTS customers (
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100),
    passport_number VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
    service_id INT PRIMARY KEY AUTO_INCREMENT,
    service_type ENUM('Domestic Flight', 'International Flight', 'Visa Service', 'Religious Package', 'Passport Service') NOT NULL,
    service_name VARCHAR(100) NOT NULL
);

INSERT INTO services (service_type, service_name) VALUES
('Domestic Flight', 'Domestic Flight Booking'),
('International Flight', 'International Flight Booking'),
('Visa Service', 'Visa Application & Punching'),
('Religious Package', 'Umrah & Hajj Packages'),
('Passport Service', 'Passport Inquiry & Form Processing')
ON DUPLICATE KEY UPDATE service_name = VALUES(service_name);

CREATE TABLE IF NOT EXISTS bookings (
    booking_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    service_id INT NOT NULL,
    amount_paid DECIMAL(10,2) NOT NULL,
    booking_date DATE NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(service_id)
);

CREATE TABLE IF NOT EXISTS queries_and_tasks (
    query_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    query_title VARCHAR(150) NOT NULL,
    query_status ENUM('Pending', 'Settled') DEFAULT 'Pending',
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
);
CREATED BY KIFAYAT ALI
DEPARTMENT OF C.S.E IUST JK.
