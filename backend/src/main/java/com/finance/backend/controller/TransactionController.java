package com.finance.backend.controller;

import com.finance.backend.dto.TransactionDTO;
import com.finance.backend.model.Transaction;
import com.finance.backend.model.User;
import com.finance.backend.repository.TransactionRepository;
import com.finance.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:4200")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        List<User> users = userRepository.findAll();
        return users.isEmpty() ? null : users.get(0);
    }

    @PostMapping
    public Transaction addTransaction(@RequestBody TransactionDTO dto) {
        User user = getCurrentUser();
        if (user == null) {
            throw new RuntimeException("No user found. Please create a user first.");
        }

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setType(dto.getType());
        transaction.setAmount(dto.getAmount());
        transaction.setCategory(dto.getCategory());
        transaction.setDescription(dto.getDescription());
        transaction.setDate(dto.getDate() != null ? dto.getDate() : LocalDate.now());

        Transaction saved = transactionRepository.save(transaction);
        System.out.println("Saved transaction with ID: " + saved.getId());
        return saved;
    }

    @GetMapping
    public List<Transaction> getTransactions() {
        User user = getCurrentUser();
        if (user == null) {
            return List.of();
        }
        return transactionRepository.findByUserOrderByDateDesc(user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTransaction(@PathVariable Long id) {
        try {
            if (!transactionRepository.existsById(id)) {
                return ResponseEntity.badRequest().body("Transaction not found with id: " + id);
            }
            transactionRepository.deleteById(id);
            return ResponseEntity.ok("Transaction deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
}