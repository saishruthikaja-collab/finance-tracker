package com.finance.backend.controller;

import com.finance.backend.model.User;
import com.finance.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "http://localhost:4200")
public class ProfileController {

    @Autowired
    private UserRepository userRepository;

    private User getFirstUser() {
        List<User> users = userRepository.findAll();
        return users.isEmpty() ? null : users.get(0);
    }

    @GetMapping
    public Map<String, Object> getProfile() {
        User user = getFirstUser();
        Map<String, Object> profile = new HashMap<>();

        if (user != null) {
            profile.put("id", user.getId());
            profile.put("email", user.getEmail());
            profile.put("role", user.getRole());
            profile.put("monthlyIncome", user.getMonthlyIncome());
            profile.put("savingsGoal", user.getSavingsGoal());
        }

        return profile;
    }

    @PutMapping
    public User updateProfile(@RequestBody Map<String, Object> updates) {
        User user = getFirstUser();

        if (user != null) {
            if (updates.containsKey("email")) {
                user.setEmail((String) updates.get("email"));
            }
            if (updates.containsKey("monthlyIncome")) {
                user.setMonthlyIncome(Double.valueOf(updates.get("monthlyIncome").toString()));
            }
            if (updates.containsKey("savingsGoal")) {
                user.setSavingsGoal(Double.valueOf(updates.get("savingsGoal").toString()));
            }
            user = userRepository.save(user);
        }

        return user;  // Return the updated user
    }
}