
package com.elsewhere.cardatabase.controller;

import com.elsewhere.cardatabase.domain.Car;
import com.elsewhere.cardatabase.domain.CarRepository;
import com.elsewhere.cardatabase.domain.Owner;
import com.elsewhere.cardatabase.domain.OwnerRepository;
import com.elsewhere.cardatabase.dto.CarRequest;
import com.elsewhere.cardatabase.dto.CarResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/cars")
public class CarController {

    private final CarRepository carRepository;
    private final OwnerRepository ownerRepository;

    public CarController(CarRepository carRepository,
                         OwnerRepository ownerRepository) {
        this.carRepository = carRepository;
        this.ownerRepository = ownerRepository;
    }

    // GET: Retrieve all cars
    @GetMapping
    @Transactional(readOnly = true)
    public List<CarResponse> getCars() {
        List<CarResponse> result = new ArrayList<>();

        carRepository.findAll().forEach(car ->
                result.add(toResponse(car)));

        return result;
    }

    // POST: Add a new car
    @PostMapping
    @Transactional
    public ResponseEntity<?> addCar(@RequestBody CarRequest request) {

        Owner owner = ownerRepository.findById(request.owner_id())
                .orElse(null);

        if (owner == null) {
            return ResponseEntity.badRequest()
                    .body("Owner not found");
        }

        Car car = new Car(
                request.brand(),
                request.model(),
                request.color(),
                request.registration_number(),
                request.model_year(),
                request.price(),
                owner
        );

        Car savedCar = carRepository.save(car);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(java.util.Map.of("id", savedCar.getId()));
    }

    // PUT: Update an existing car
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<?> updateCar(
            @PathVariable Long id,
            @RequestBody CarRequest request) {

        Car car = carRepository.findById(id).orElse(null);

        if (car == null) {
            return ResponseEntity.notFound().build();
        }

        Owner owner = ownerRepository.findById(request.owner_id())
                .orElse(null);

        if (owner == null) {
            return ResponseEntity.badRequest()
                    .body("Owner not found");
        }

        car.setBrand(request.brand());
        car.setModel(request.model());
        car.setColor(request.color());
        car.setRegistrationNumber(request.registration_number());
        car.setModelYear(request.model_year());
        car.setPrice(request.price());
        car.setOwner(owner);

        carRepository.save(car);

        return ResponseEntity.ok(
                java.util.Map.of("updated", true));
    }

    // DELETE: Remove a car
    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> deleteCar(@PathVariable Long id) {

        if (!carRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        carRepository.deleteById(id);

        return ResponseEntity.ok(
                java.util.Map.of("deleted", true));
    }

    // Convert Java entity into React response format
    private CarResponse toResponse(Car car) {

        Owner owner = car.getOwner();

        return new CarResponse(
                car.getId(),
                car.getBrand(),
                car.getModel(),
                car.getColor(),
                car.getRegistrationNumber(),
                car.getModelYear(),
                car.getPrice(),
                owner.getOwnerid(),
                owner.getFirstname() + " " + owner.getLastname()
        );
    }
}
