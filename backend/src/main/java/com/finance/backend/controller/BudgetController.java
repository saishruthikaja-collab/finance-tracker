package com.finance.backend.controller;

import com.finance.backend.dto.BudgetDTO;
import com.finance.backend.model.Budget;
import com.finance.backend.model.User;
import com.finance.backend.repository.BudgetRepository;
import com.finance.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.security.core.context.SecurityContextHolder;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin(origins = "http://localhost:4200")
public class BudgetController {

    @Autowired
    private BudgetRepository budgetRepository;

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
    public Budget addBudget(@RequestBody BudgetDTO dto) {
        User user = getCurrentUser();
        Budget budget = new Budget();
        budget.setUser(user);
        budget.setCategory(dto.getCategory());
        budget.setAmount(dto.getAmount());
        budget.setMonth(dto.getMonth());
        budget.setYear(dto.getYear());
        return budgetRepository.save(budget);
    }

    @GetMapping
    public List<Budget> getBudgets() {
        User user = getCurrentUser();
        return budgetRepository.findByUser(user);
    }
}