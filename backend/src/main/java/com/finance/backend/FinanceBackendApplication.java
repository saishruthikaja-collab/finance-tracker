package com.finance.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {"com.finance.backend", "controller", "config", "service", "repository", "model", "security"})
public class FinanceBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(FinanceBackendApplication.class, args);
        System.out.println("🚀 Finance Backend Started on port 8082!");
    }
}