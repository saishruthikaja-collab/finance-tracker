package com.finance.backend.repository;

import com.finance.backend.model.Savings;
import com.finance.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SavingsRepository extends JpaRepository<Savings, Long> {
    List<Savings> findByUser(User user);
}