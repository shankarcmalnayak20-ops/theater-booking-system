
package com.aiet.theatre;

import com.aiet.theatre.entity.TheatreBooking;
import com.aiet.theatre.repository.TheatreRepository;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.PathItem;
import io.swagger.v3.oas.models.parameters.Parameter;
import io.swagger.v3.oas.models.media.IntegerSchema;
import io.swagger.v3.oas.models.media.StringSchema;

import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.ArrayList;

@Configuration
public class SwaggerBookingIdConfig {

    private final TheatreRepository theatreRepository;

    public SwaggerBookingIdConfig(TheatreRepository theatreRepository) {
        this.theatreRepository = theatreRepository;
    }

    @Bean
    public OpenApiCustomizer bookingDropdownCustomizer() {

        return (OpenAPI openApi) -> {

            List<TheatreBooking> bookings = theatreRepository.findAll();

            // Existing Booking IDs
            List<Number> bookingIds = new ArrayList<>(
                bookings.stream()
                    .map(booking -> booking.getBookingId())
                    .toList()
            );

            // Existing Movie Names
            List<String> movieNames = bookings.stream()
                    .map(booking -> booking.getMovieName())
                    .distinct()
                    .sorted()
                    .toList();

            // Existing Show Dates
            List<String> showDates = bookings.stream()
                    .map(booking -> booking.getShowDate().toString())
                    .distinct()
                    .sorted()
                    .toList();

            // Existing Customer Names
            List<String> customerNames = bookings.stream()
                    .map(booking -> booking.getCustomerName())
                    .distinct()
                    .sorted()
                    .toList();

            // 1. Booking ID dropdown for GET, PUT and DELETE
            String bookingPath = "/api/v1/theatre-bookings/{id}";

            if (openApi.getPaths().get(bookingPath) != null) {

                openApi.getPaths().get(bookingPath)
                    .readOperations()
                    .forEach(operation -> {

                        if (operation.getParameters() != null) {

                            operation.getParameters().forEach(parameter -> {

                                if ("id".equals(parameter.getName())) {

                                    IntegerSchema idSchema =
                                            new IntegerSchema();

                                    idSchema.setEnum(bookingIds);

                                    parameter.setSchema(idSchema);
                                    parameter.setDescription(
                                            "Select an existing Booking ID"
                                    );
                                }
                            });
                        }
                    });
            }

            // 2. Movie Name dropdown
            addStringDropdown(
                openApi,
                "/api/v1/theatre-bookings/reports/movie",
                "movieName",
                movieNames,
                "Select an existing Movie Name"
            );

            // 3. Show Date dropdown
            addStringDropdown(
                openApi,
                "/api/v1/theatre-bookings/reports/date",
                "showDate",
                showDates,
                "Select an existing Show Date"
            );

            // 4. Customer Name dropdown
            addStringDropdown(
                openApi,
                "/api/v1/theatre-bookings/reports/customer",
                "customerName",
                customerNames,
                "Select an existing Customer Name"
            );
        };
    }

    private void addStringDropdown(
            OpenAPI openApi,
            String path,
            String parameterName,
            List<String> values,
            String description) {

        if (openApi.getPaths() == null ||
                openApi.getPaths().get(path) == null) {
            return;
        }

        PathItem pathItem = openApi.getPaths().get(path);
        Operation operation = pathItem.getGet();

        if (operation == null || operation.getParameters() == null) {
            return;
        }

        operation.getParameters().forEach(parameter -> {

            if (parameterName.equals(parameter.getName())) {

                StringSchema schema = new StringSchema();

                if ("showDate".equals(parameterName)) {
                    schema.setFormat("date");
                }

                schema.setEnum(values);

                parameter.setSchema(schema);
                parameter.setDescription(description);
            }
        });
    }
}
