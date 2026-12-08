
package com.elsewhere.cardatabase.controller;

import com.elsewhere.cardatabase.security.TokenService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final TokenService tokenService;

    public AuthController(TokenService tokenService) {
        this.tokenService = tokenService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        if (request.username() == null || request.password() == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Username and password are required"));
        }

        String role;

        if (request.username().equals("admin")
                && request.password().equals("admin")) {

            role = "ADMIN";

        } else if (request.username().equals("user")
                && request.password().equals("user")) {

            role = "USER";

        } else {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid username or password"));
        }

        String token = tokenService.createToken(
                request.username(),
                role
        );

        return ResponseEntity.ok(
                new LoginResponse(request.username(), role, token)
        );
    }

    public record LoginRequest(String username, String password) {}

    public record LoginResponse(String username, String role, String token) {}
}
