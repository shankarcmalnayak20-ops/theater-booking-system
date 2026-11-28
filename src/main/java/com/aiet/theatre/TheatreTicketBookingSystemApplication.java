
package com.aiet.theatre;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;

@SpringBootApplication
public class TheatreTicketBookingSystemApplication {

    public static void main(String[] args) {
        SpringApplication.run(
            TheatreTicketBookingSystemApplication.class, args);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void openSwagger() {
        try {
            String url = "http://localhost:8080/swagger-ui/index.html";

            System.out.println("Opening Swagger UI: " + url);

            new ProcessBuilder(
                "cmd", "/c", "start", "", url
            ).start();
            new ProcessBuilder(
            	    "cmd", "/c", "start", "", "http://localhost:8080/"
            	).start();

        } catch (Exception e) {
            System.out.println("Unable to open Swagger automatically");
            e.printStackTrace();
        }
    }
}
