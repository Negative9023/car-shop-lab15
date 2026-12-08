
package com.elsewhere.cardatabase;

import com.elsewhere.cardatabase.domain.Car;
import com.elsewhere.cardatabase.domain.CarRepository;
import com.elsewhere.cardatabase.domain.Owner;
import com.elsewhere.cardatabase.domain.OwnerRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class CardatabaseApplication {

    public static void main(String[] args) {
        SpringApplication.run(CardatabaseApplication.class, args);
    }

    @Bean
    CommandLineRunner seedDatabase(CarRepository cars, OwnerRepository owners) {
        return args -> {

            if (cars.count() > 0 || owners.count() > 0) {
                return;
            }

            Owner aiko = new Owner("Aiko", "Tanaka");
            Owner ren = new Owner("Ren", "Sato");

            owners.save(aiko);
            owners.save(ren);

            cars.save(new Car(
                    "Toyota", "Prius", "Pearl white",
                    "ELW-2041", 2023, 28500, aiko
            ));

            cars.save(new Car(
                    "Honda", "Civic", "Midnight blue",
                    "ELW-1187", 2022, 24900, ren
            ));

            cars.save(new Car(
                    "Nissan", "Leaf", "Silver",
                    "ELW-0532", 2024, 31900, ren
            ));
        };
    }
}
