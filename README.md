THEATRE TICKET BOOKING MANAGEMENT SYSTEM
Student: SHANKAR H C
USN: 4AL24CS180
Technology: Java 21, Spring Boot, Spring Data JPA, MySQL 8

IMPORTANT BEFORE RUNNING:

1. Select the TheatreTicketBookingSystem folder.
2. Open src/main/resources/application.properties.
3. Change spring.datasource.password=CHANGE_ME_TO_YOUR_MYSQL_PASSWORD
   to your actual MySQL root password. Do not share your password.
4. Save the file. Right-click project > Maven > Update Project.
5. Make sure MySQL80 service is running.
6. Run TheatreTicketBookingSystemApplication.java as Java Application.
7. Open http://localhost:8080/swagger-ui/index.html

The database theatre_booking_db is created automatically by the JDBC URL.
Hibernate creates/updates the TheatreBookings table.

SHOW TIME FORMAT:
Use 24-hour HH:mm format, e.g. 18:30 (not 6:30 PM).
SHOW DATE FORMAT:
Use yyyy-MM-dd, e.g. 2026-11-20.

TICKET PRICE:
Default unit price is Rs.150 per seat, configured in application.properties.
TotalAmount = SeatsBooked * UnitPrice.
If the teacher gave a different unit price, change theatre.ticket.unit-price.

REQUIRED ENDPOINTS:
POST   /api/v1/theatre-bookings
GET    /api/v1/theatre-bookings
GET    /api/v1/theatre-bookings/{id}
PUT    /api/v1/theatre-bookings/{id}
DELETE /api/v1/theatre-bookings/{id}
GET    /api/v1/theatre-bookings/reports/date?showDate=2026-11-20
GET    /api/v1/theatre-bookings/reports/movie?movieName=KGF
GET    /api/v1/theatre-bookings/reports/customer?customerName=Rahul

Expected status codes:
POST 201, GET 200, PUT 200, DELETE 204, Reports 200.

If port 8080 is already occupied, stop the other application using that port before starting this project.
