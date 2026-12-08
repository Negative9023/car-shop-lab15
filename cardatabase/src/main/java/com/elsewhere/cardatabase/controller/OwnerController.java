
package com.elsewhere.cardatabase.controller;

import com.elsewhere.cardatabase.domain.Owner;
import com.elsewhere.cardatabase.domain.OwnerRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/owners")
public class OwnerController {

    private final OwnerRepository ownerRepository;

    public OwnerController(OwnerRepository ownerRepository) {
        this.ownerRepository = ownerRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getOwners() {

        List<Map<String, Object>> result = new ArrayList<>();

        for (Owner owner : ownerRepository.findAll()) {

            Map<String, Object> ownerData = Map.of(
                    "ownerid", owner.getOwnerid(),
                    "firstname", owner.getFirstname(),
                    "lastname", owner.getLastname()
            );

            result.add(ownerData);
        }

        return result;
    }
}
