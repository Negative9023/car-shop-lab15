
package com.elsewhere.cardatabase.security;

import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;

@Service
public class TokenService {

    private final Map<String, UserInfo> tokens =
            new ConcurrentHashMap<>();

    public String createToken(String username, String role) {

        String token = UUID.randomUUID().toString();

        tokens.put(token, new UserInfo(username, role));

        return token;
    }

    public UserInfo getUser(String token) {
        return tokens.get(token);
    }

    public void removeToken(String token) {
        tokens.remove(token);
    }

    public record UserInfo(String username, String role) {
    }
}
