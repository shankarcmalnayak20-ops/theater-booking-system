package com.aiet.theatre.controller;

import com.aiet.theatre.dto.TheatreBookingDTO;
import com.aiet.theatre.service.TheatreService;

import jakarta.validation.Valid;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/theatre-bookings")
public class TheatreBookingController {

    private final TheatreService theatreService;

    public TheatreBookingController(TheatreService theatreService) {
        this.theatreService = theatreService;
    }

    // 1. BookingAdd
    @Operation(summary = "Add a new theatre booking")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Booking created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid booking details")
    })
    @PostMapping
    public ResponseEntity<TheatreBookingDTO> addBooking(
            @Valid @RequestBody TheatreBookingDTO dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(theatreService.addBooking(dto));
    }

    // 2. BookingDisplay
    @GetMapping
    public ResponseEntity<List<TheatreBookingDTO>> getAllBookings() {
        return ResponseEntity.ok(theatreService.getAllBookings());
    }

    // Seats already taken for a show (used by the seat selection screen)
    @GetMapping("/seats/taken")
    public ResponseEntity<List<String>> getTakenSeats(
            @RequestParam String movieName,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate,
            @RequestParam String showTime,
            @RequestParam(required = false) Integer excludeBookingId) {

        return ResponseEntity.ok(theatreService.getTakenSeats(movieName, showDate, showTime, excludeBookingId));
    }

    // 3. BookingGetById
    @GetMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> getBookingById(
            @PathVariable Integer id) {

        return ResponseEntity.ok(theatreService.getBookingById(id));
    }

    // 4. BookingUpdate
    @PutMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> updateBooking(
            @PathVariable Integer id,
            @Valid @RequestBody TheatreBookingDTO dto) {

        return ResponseEntity.ok(theatreService.updateBooking(id, dto));
    }

    // 5. BookingCancel
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelBooking(@PathVariable Integer id) {

        theatreService.cancelBooking(id);

        return ResponseEntity.noContent().build();
    }

    // 6. Report by date
    @GetMapping("/reports/date")
    public ResponseEntity<List<TheatreBookingDTO>> getBookingsByDate(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate showDate) {

        return ResponseEntity.ok(theatreService.getBookingsByDate(showDate));
    }

    // 7. Report by movie
    @GetMapping("/reports/movie")
    public ResponseEntity<List<TheatreBookingDTO>> getBookingsByMovie(
            @RequestParam String movieName) {

        return ResponseEntity.ok(theatreService.getBookingsByMovie(movieName));
    }

    // 8. Report by customer
    @GetMapping("/reports/customer")
    public ResponseEntity<List<TheatreBookingDTO>> getBookingsByCustomer(
            @RequestParam String customerName) {

        return ResponseEntity.ok(theatreService.getBookingsByCustomer(customerName));
    }
}