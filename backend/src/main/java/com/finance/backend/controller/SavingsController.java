package com.finance.backend.controller;

import com.finance.backend.dto.SavingsDTO;
import com.finance.backend.model.Savings;
import com.finance.backend.model.User;
import com.finance.backend.repository.SavingsRepository;
import com.finance.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.security.core.context.SecurityContextHolder;
@RestController
@RequestMapping("/api/savings")
@CrossOrigin(origins = "http://localhost:4200")
public class SavingsController {

    @Autowired
    private SavingsRepository savingsRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        // Try to get authenticated user first
        try {
            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null) return user;
        } catch (Exception e) {
            // If no authentication, get first user
        }
        // Fallback to first user in database
        return userRepository.findAll().stream().findFirst().orElse(null);
    }

    @PostMapping
    public Savings addSavings(@RequestBody SavingsDTO dto) {
        User user = getCurrentUser();
        Savings savings = new Savings();
        savings.setUser(user);
        savings.setName(dto.getName());
        savings.setTargetAmount(dto.getTargetAmount());
        savings.setCurrentAmount(dto.getCurrentAmount() != null ? dto.getCurrentAmount() : 0.0);
        savings.setTargetDate(dto.getTargetDate());
        return savingsRepository.save(savings);
    }

    @GetMapping
    public List<Savings> getSavings() {
        User user = getCurrentUser();
        return savingsRepository.findByUser(user);
    }

    @PutMapping("/{id}/add")
    public Savings addMoney(@PathVariable Long id, @RequestParam Double amount) {
        Savings savings = savingsRepository.findById(id).orElseThrow();
        savings.setCurrentAmount(savings.getCurrentAmount() + amount);
        return savingsRepository.save(savings);
    }
}