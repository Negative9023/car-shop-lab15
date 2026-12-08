package com.elsewhere.cardatabase.domain;

import org.springframework.data.repository.CrudRepository;
import java.util.List;

public interface CarRepository extends CrudRepository<Car, Long> {
    List<Car> findByBrand(String brand);
    List<Car> findByOwner_Ownerid(Long ownerid);
}
