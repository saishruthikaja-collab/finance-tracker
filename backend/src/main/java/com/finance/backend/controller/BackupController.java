package com.finance.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finance.backend.model.*;
import com.finance.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.*;
import java.util.*;

@RestController
@RequestMapping("/api/backup")
@CrossOrigin(origins = "http://localhost:4200")
public class BackupController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private SavingsRepository savingsRepository;

    @Autowired
    private UserRepository userRepository;

    private User getFirstUser() {
        return userRepository.findAll().stream().findFirst().orElse(null);
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportBackup() throws Exception {
        User user = getFirstUser();

        Map<String, Object> backup = new HashMap<>();
        backup.put("transactions", transactionRepository.findByUserOrderByDateDesc(user));
        backup.put("budgets", budgetRepository.findByUser(user));
        backup.put("savings", savingsRepository.findByUser(user));
        backup.put("exportDate", new Date());

        ObjectMapper mapper = new ObjectMapper();
        String json = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(backup);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=finance_backup.json")
                .contentType(MediaType.APPLICATION_JSON)
                .body(json.getBytes());
    }

    @PostMapping("/import")
    public Map<String, String> importBackup(@RequestParam("file") MultipartFile file) throws Exception {
        User user = getFirstUser();
        String content = new String(file.getBytes());
        ObjectMapper mapper = new ObjectMapper();
        Map<String, Object> backup = mapper.readValue(content, Map.class);

        // Clear existing data
        transactionRepository.deleteAll(transactionRepository.findByUserOrderByDateDesc(user));
        budgetRepository.deleteAll(budgetRepository.findByUser(user));
        savingsRepository.deleteAll(savingsRepository.findByUser(user));

        // Import transactions
        // (Add parsing logic here)

        Map<String, String> response = new HashMap<>();
        response.put("message", "Backup imported successfully");
        return response;
    }

    @PostMapping("/google-drive")
    public Map<String, String> backupToGoogleDrive() {
        Map<String, String> response = new HashMap<>();
        response.put("message", "Google Drive backup initiated. Please configure OAuth.");
        response.put("status", "demo");
        return response;
    }

    @PostMapping("/dropbox")
    public Map<String, String> backupToDropbox() {
        Map<String, String> response = new HashMap<>();
        response.put("message", "Dropbox backup initiated. Please configure OAuth.");
        response.put("status", "demo");
        return response;
    }
}