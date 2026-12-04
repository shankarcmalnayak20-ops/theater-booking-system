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
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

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
        copyToEntity(dto, booking, null);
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
        copyToEntity(dto, booking, id);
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

    @Override
    @Transactional(readOnly = true)
    public List<String> getTakenSeats(String movieName, LocalDate showDate, String showTime, Integer excludeBookingId) {
        return theatreRepository
                .findByMovieNameIgnoreCaseAndShowDateAndShowTime(movieName.trim(), showDate, showTime.trim())
                .stream()
                .filter(b -> excludeBookingId == null || !Objects.equals(b.getBookingId(), excludeBookingId))
                .map(TheatreBooking::getSeatNumbers)
                .filter(Objects::nonNull)
                .flatMap(seats -> Arrays.stream(seats.split(",")))
                .map(String::trim)
                .filter(seat -> !seat.isEmpty())
                .toList();
    }

    // Checks seat count, seat range (A1 to H10) and double booking. Returns clean "A1,A2" text.
    private String validateSeats(TheatreBookingDTO dto, Integer excludeBookingId) {
        List<String> seats = Arrays.stream(dto.getSeatNumbers().split(","))
                .map(seat -> seat.trim().toUpperCase())
                .filter(seat -> !seat.isEmpty())
                .toList();

        if (seats.size() != dto.getSeatsBooked()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Please select exactly " + dto.getSeatsBooked() + " seat(s).");
        }
        if (seats.stream().distinct().count() != seats.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Same seat selected twice.");
        }
        for (String seat : seats) {
            if (!seat.matches("^[A-H]([1-9]|10)$")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Invalid seat " + seat + ". Seats are A1 to H10.");
            }
        }

        List<String> taken = getTakenSeats(dto.getMovieName(), dto.getShowDate(), dto.getShowTime(), excludeBookingId);
        List<String> clash = seats.stream().filter(taken::contains).toList();
        if (!clash.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Seat(s) " + String.join(", ", clash) + " already booked for this show. Please choose other seats.");
        }
        return String.join(",", seats);
    }

    private void copyToEntity(TheatreBookingDTO dto, TheatreBooking booking, Integer excludeBookingId) {
        booking.setSeatNumbers(validateSeats(dto, excludeBookingId));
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
        dto.setSeatNumbers(booking.getSeatNumbers());
        dto.setTotalAmount(booking.getTotalAmount());
        return dto;
    }
}