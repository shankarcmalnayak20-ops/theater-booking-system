package com.aiet.theatre.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class TheatreBookingDTO {

    private Integer bookingId;

    @NotBlank(message = "Customer name is required")
    @Size(max = 100, message = "Customer name must not exceed 100 characters")
    private String customerName;

    @NotBlank(message = "Movie name is required")
    @Size(max = 100, message = "Movie name must not exceed 100 characters")
    private String movieName;

    @NotNull(message = "Show date is required")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate showDate;

    @NotBlank(message = "Show time is required")
    @Pattern(regexp = "^([01]?[0-9]|2[0-3]):[0-5][0-9]$", message = "Show time must be in HH:mm format, for example 18:30")
    private String showTime;

    @NotNull(message = "Number of seats is required")
    @Min(value = 1, message = "Seats booked must be greater than zero")
    private Integer seatsBooked;

    @NotBlank(message = "Please select your seat numbers")
    @Size(max = 200, message = "Too many seat numbers")
    @Pattern(regexp = "^[A-Za-z][0-9]{1,2}(\\s*,\\s*[A-Za-z][0-9]{1,2})*$", message = "Seat numbers must look like A1,A2,B5")
    private String seatNumbers;

    private BigDecimal totalAmount;

    public TheatreBookingDTO() {}

    public Integer getBookingId() { return bookingId; }
    public void setBookingId(Integer bookingId) { this.bookingId = bookingId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getMovieName() { return movieName; }
    public void setMovieName(String movieName) { this.movieName = movieName; }
    public LocalDate getShowDate() { return showDate; }
    public void setShowDate(LocalDate showDate) { this.showDate = showDate; }
    public String getShowTime() { return showTime; }
    public void setShowTime(String showTime) { this.showTime = showTime; }
    public Integer getSeatsBooked() { return seatsBooked; }
    public void setSeatsBooked(Integer seatsBooked) { this.seatsBooked = seatsBooked; }
    public String getSeatNumbers() { return seatNumbers; }
    public void setSeatNumbers(String seatNumbers) { this.seatNumbers = seatNumbers; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
}