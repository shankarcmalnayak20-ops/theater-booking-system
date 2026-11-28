package com.aiet.theatre.service.impl;

import com.aiet.theatre.dto.TheatreBookingDTO;
import com.aiet.theatre.entity.TheatreBooking;
import com.aiet.theatre.repository.TheatreRepository;
import com.aiet.theatre.service.TheatreService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class TheatreServiceImpl implements TheatreService {

    private final TheatreRepository theatreRepository;

    // Unit price is configurable in application.properties.
    @Value("${theatre.ticket.unit-price:150.00}")
    private BigDecimal unitPrice;

    public TheatreServiceImpl(TheatreRepository theatreRepository) {
        this.theatreRepository = theatreRepository;
    }

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {
        TheatreBooking booking = new TheatreBooking();
        copyToEntity(dto, booking);
        booking.setTotalAmount(unitPrice.multiply(BigDecimal.valueOf(dto.getSeatsBooked())));
        return toDTO(theatreRepository.save(booking));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getAllBookings() {
        return theatreRepository.findAll().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TheatreBookingDTO getBookingById(Integer id) {
        return toDTO(findBooking(id));
    }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        TheatreBooking booking = findBooking(id);
        copyToEntity(dto, booking);
        booking.setTotalAmount(unitPrice.multiply(BigDecimal.valueOf(dto.getSeatsBooked())));
        return toDTO(theatreRepository.save(booking));
    }

    @Override
    public void cancelBooking(Integer id) {
        TheatreBooking booking = findBooking(id);
        theatreRepository.delete(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByDate(LocalDate showDate) {
        return theatreRepository.findByShowDate(showDate).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByMovie(String movieName) {
        return theatreRepository.findByMovieNameIgnoreCase(movieName).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByCustomer(String customerName) {
        return theatreRepository.findByCustomerNameIgnoreCase(customerName).stream().map(this::toDTO).toList();
    }

    private TheatreBooking findBooking(Integer id) {
        return theatreRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found with ID: " + id));
    }

    private void copyToEntity(TheatreBookingDTO dto, TheatreBooking booking) {
        booking.setCustomerName(dto.getCustomerName().trim());
        booking.setMovieName(dto.getMovieName().trim());
        booking.setShowDate(dto.getShowDate());
        booking.setShowTime(dto.getShowTime().trim());
        booking.setSeatsBooked(dto.getSeatsBooked());
    }

    private TheatreBookingDTO toDTO(TheatreBooking booking) {
        TheatreBookingDTO dto = new TheatreBookingDTO();
        dto.setBookingId(booking.getBookingId());
        dto.setCustomerName(booking.getCustomerName());
        dto.setMovieName(booking.getMovieName());
        dto.setShowDate(booking.getShowDate());
        dto.setShowTime(booking.getShowTime());
        dto.setSeatsBooked(booking.getSeatsBooked());
        dto.setTotalAmount(booking.getTotalAmount());
        return dto;
    }
}
