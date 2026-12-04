package com.aiet.theatre.service;

import com.aiet.theatre.dto.TheatreBookingDTO;
import java.time.LocalDate;
import java.util.List;

public interface TheatreService {
    TheatreBookingDTO addBooking(TheatreBookingDTO dto);
    List<TheatreBookingDTO> getAllBookings();
    TheatreBookingDTO getBookingById(Integer id);
    TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto);
    void cancelBooking(Integer id);
    List<TheatreBookingDTO> getBookingsByDate(LocalDate showDate);
    List<TheatreBookingDTO> getBookingsByMovie(String movieName);
    List<TheatreBookingDTO> getBookingsByCustomer(String customerName);

    // Seats already booked for one show (movie + date + time).
    // excludeBookingId is used while editing, so your own seats stay selectable.
    List<String> getTakenSeats(String movieName, LocalDate showDate, String showTime, Integer excludeBookingId);
}