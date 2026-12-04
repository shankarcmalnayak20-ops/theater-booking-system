# THEATRE TICKET BOOKING MANAGEMENT SYSTEM

**Student:** SHANKAR H C  
**USN:** 4AL24CS180  

**Technology:**
- Java 21
- Spring Boot
- Spring Data JPA
- MySQL 8

---

## IMPORTANT BEFORE RUNNING

Follow these steps before running the project.

### 1. Select the Project

Select/open the:

```text
TheatreTicketBookingSystem
```

folder in Eclipse or your Spring Boot IDE.

### 2. Configure MySQL Password

Open:

```text
src/main/resources/application.properties
```

Find:

```properties
spring.datasource.password=CHANGE_ME_TO_YOUR_MYSQL_PASSWORD
```

Replace `CHANGE_ME_TO_YOUR_MYSQL_PASSWORD` with your actual MySQL root password.

**Do not share your MySQL password with anyone.**

### 3. Save the File

Save `application.properties` after entering your password.

### 4. Update Maven Project

In Eclipse:

```text
Right-click Project
        ↓
Maven
        ↓
Update Project
```

Complete the Maven update.

### 5. Start MySQL

Make sure the **MySQL80** service is running.

The application requires MySQL to be running before starting the Spring Boot application.

### 6. Run the Application

Open:

```text
TheatreTicketBookingSystemApplication.java
```

Then:

```text
Right-click
    ↓
Run As
    ↓
Java Application
```

### 7. Open Swagger UI

After the application starts successfully, open:

```text
http://localhost:8080/swagger-ui/index.html
```

Swagger UI can be used to test all the REST API endpoints.

---

## DATABASE

The database name is:

```text
theatre_booking_db
```

The database is created automatically through the JDBC URL.

Hibernate automatically creates/updates the:

```text
TheatreBookings
```

table.

No manual table creation is required.

---

## DATE AND TIME FORMAT

### Show Time

Use **24-hour format**:

```text
HH:mm
```

Example:

```text
18:30
```

Do not use:

```text
6:30 PM
```

### Show Date

Use:

```text
yyyy-MM-dd
```

Example:

```text
2026-11-20
```

---

## TICKET PRICE

The default ticket price is:

```text
Rs.150 per seat
```

The unit price is configured in:

```text
application.properties
```

Property:

```properties
theatre.ticket.unit-price=150
```

### Total Amount Calculation

The total amount is calculated as:

```text
TotalAmount = SeatsBooked × UnitPrice
```

### Example

If:

```text
SeatsBooked = 3
UnitPrice = Rs.150
```

Then:

```text
TotalAmount = 3 × 150
            = Rs.450
```

If the teacher specifies a different ticket price, change:

```properties
theatre.ticket.unit-price
```

in `application.properties`.

---

# REST API ENDPOINTS

The project provides the following required endpoints.

## 1. Create Theatre Booking

**Method:**

```text
POST
```

**Endpoint:**

```text
/api/v1/theatre-bookings
```

**Expected Status Code:**

```text
201 Created
```

---

## 2. Get All Theatre Bookings

**Method:**

```text
GET
```

**Endpoint:**

```text
/api/v1/theatre-bookings
```

**Expected Status Code:**

```text
200 OK
```

---

## 3. Get Theatre Booking by ID

**Method:**

```text
GET
```

**Endpoint:**

```text
/api/v1/theatre-bookings/{id}
```

**Expected Status Code:**

```text
200 OK
```

---

## 4. Update Theatre Booking

**Method:**

```text
PUT
```

**Endpoint:**

```text
/api/v1/theatre-bookings/{id}
```

**Expected Status Code:**

```text
200 OK
```

---

## 5. Delete Theatre Booking

**Method:**

```text
DELETE
```

**Endpoint:**

```text
/api/v1/theatre-bookings/{id}
```

**Expected Status Code:**

```text
204 No Content
```

---

# REPORT ENDPOINTS

## 6. Report by Show Date

**Method:**

```text
GET
```

**Endpoint:**

```text
/api/v1/theatre-bookings/reports/date?showDate=2026-11-20
```

**Expected Status Code:**

```text
200 OK
```

Example:

```text
GET /api/v1/theatre-bookings/reports/date?showDate=2026-11-20
```

---

## 7. Report by Movie Name

**Method:**

```text
GET
```

**Endpoint:**

```text
/api/v1/theatre-bookings/reports/movie?movieName=KGF
```

**Expected Status Code:**

```text
200 OK
```

Example:

```text
GET /api/v1/theatre-bookings/reports/movie?movieName=KGF
```

---

## 8. Report by Customer Name

**Method:**

```text
GET
```

**Endpoint:**

```text
/api/v1/theatre-bookings/reports/customer?customerName=Rahul
```

**Expected Status Code:**

```text
200 OK
```

Example:

```text
GET /api/v1/theatre-bookings/reports/customer?customerName=Rahul
```

---

# EXPECTED HTTP STATUS CODES

| Operation | HTTP Method | Expected Status |
|---|---|---|
| Create Booking | POST | 201 Created |
| Get All Bookings | GET | 200 OK |
| Get Booking by ID | GET | 200 OK |
| Update Booking | PUT | 200 OK |
| Delete Booking | DELETE | 204 No Content |
| Date Report | GET | 200 OK |
| Movie Report | GET | 200 OK |
| Customer Report | GET | 200 OK |

---

# SWAGGER UI

After successfully starting the application, open:

```text
http://localhost:8080/swagger-ui/index.html
```

Swagger provides an interactive interface for testing the APIs.

You can:

- Create a booking
- View all bookings
- View a booking by ID
- Update a booking
- Delete a booking
- Generate date reports
- Generate movie reports
- Generate customer reports

---

# PROJECT TECHNOLOGY

The project is developed using:

```text
Java 21
Spring Boot
Spring Data JPA
MySQL 8
```

### Java 21

Used as the programming language and runtime.

### Spring Boot

Used to develop the RESTful backend application.

### Spring Data JPA

Used for database operations and communication between the application and MySQL database.

### MySQL 8

Used as the relational database for storing theatre booking information.

---

# IMPORTANT NOTES

1. Make sure **MySQL80** is running before starting the application.
2. Enter the correct MySQL password in `application.properties`.
3. Do not share your MySQL password.
4. Use **24-hour time format** such as `18:30`.
5. Use **yyyy-MM-dd** date format such as `2026-11-20`.
6. The default ticket price is **Rs.150 per seat**.
7. The database `theatre_booking_db` is created automatically.
8. Hibernate creates/updates the `TheatreBookings` table.
9. Use Swagger UI to test the REST APIs.
10. If port `8080` is already occupied, stop the other application using port `8080` before starting this project.

---

# PORT 8080 ISSUE

If the application does not start because port `8080` is already in use, stop the other application that is currently using port `8080`.

Then start:

```text
TheatreTicketBookingSystemApplication.java
```

again.

The application should then be available at:

```text
http://localhost:8080
```

and Swagger UI at:

```text
http://localhost:8080/swagger-ui/index.html
```

---

# QUICK START

For quick reference:

```text
1. Open TheatreTicketBookingSystem
          ↓
2. Open application.properties
          ↓
3. Enter MySQL root password
          ↓
4. Save the file
          ↓
5. Right-click Project → Maven → Update Project
          ↓
6. Start MySQL80
          ↓
7. Run TheatreTicketBookingSystemApplication.java
          ↓
8. Open Swagger UI
          ↓
9. http://localhost:8080/swagger-ui/index.html
```

---

## STUDENT DETAILS

 



**Student Name:** SHANKAR H C  
**USN:** 4AL24CS180  

**Project:** Theatre Ticket Booking Management System  
**Backend:** Spring Boot  
**Database:** MySQL 8  
**Java Version:** Java 21


 
## REST API ENDPOINTS

| Endpoint Name | HTTP Method | Endpoint URL | Parameters | Response | Status Code |
|---|---|---|---|---|---|
| BookingCreate | POST | `/api/v1/theatre-bookings` | Request Body | Booking details | 201 |
| BookingDisplay | GET | `/api/v1/theatre-bookings` | None | List of bookings | 200 |
| BookingGetById | GET | `/api/v1/theatre-bookings/{id}` | ID | Booking details | 200 |
| BookingUpdate | PUT | `/api/v1/theatre-bookings/{id}` | ID, Request Body | Updated booking | 200 |
| BookingCancel | DELETE | `/api/v1/theatre-bookings/{id}` | ID | Void | 204 |
| Rep: Date | GET | `/api/v1/theatre-bookings/reports/date` | showDate | Report | 200 |
| Rep: Movie | GET | `/api/v1/theatre-bookings/reports/movie` | movieName | Report | 200 |
<<<<<<< HEAD
| Rep: Customer | GET | `/api/v1/theatre-bookings/reports/customer` | customerName | Report | 200 |
=======
| Rep: Customer | GET | `/api/v1/theatre-bookings/reports/customer` | customerName | Report | 200 |
>>>>>>> 2303d06 (Updated README API endpoints table)

output-1: https://github.com/shankarcmalnayak20-ops/theater-booking-system/blob/main/output-1.png


output-2: https://github.com/shankarcmalnayak20-ops/theater-booking-system/blob/main/output-2.png


output-3: https://github.com/shankarcmalnayak20-ops/theater-booking-system/blob/main/output-3.png


output-4: https://github.com/shankarcmalnayak20-ops/theater-booking-system/blob/main/report%20by%20date.png


output-5: https://github.com/shankarcmalnayak20-ops/theater-booking-system/blob/main/report%20by%20movie.png


output-6: https://github.com/shankarcmalnayak20-ops/theater-booking-system/blob/main/report%20by%20name.png








