
package com.elsewhere.cardatabase.dto;

public record CarResponse(
        Long id,
        String brand,
        String model,
        String color,
        String registration_number,
        int model_year,
        int price,
        Long owner_id,
        String owner_name
) {
}
