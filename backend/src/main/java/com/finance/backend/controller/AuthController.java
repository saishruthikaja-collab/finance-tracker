package com.finance.backend.controller;

import com.finance.backend.dto.LoginRequest;
import com.finance.backend.dto.SignupRequest;
import com.finance.backend.model.User;
import com.finance.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/signup")
    public Map<String, String> signup(@RequestBody SignupRequest request) {
        Map<String, String> response = new HashMap<>();

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            response.put("error", "Passwords do not match");
            return response;
        }

        Optional<User> existing = userRepository.findByEmail(request.getEmail());
        if (existing.isPresent()) {
            response.put("error", "Email already exists");
            return response;
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setRole("user");

        userRepository.save(user);
        response.put("message", "User registered successfully");
        response.put("token", "dummy-token");
        response.put("email", user.getEmail());
        return response;
    }

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody LoginRequest request) {
        Map<String, String> response = new HashMap<>();

        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isEmpty()) {
            response.put("error", "Invalid credentials");
            return response;
        }

        User user = userOpt.get();
        if (!user.getPassword().equals(request.getPassword())) {
            response.put("error", "Invalid credentials");
            return response;
        }

        response.put("token", "dummy-token");
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        return response;
    }
}