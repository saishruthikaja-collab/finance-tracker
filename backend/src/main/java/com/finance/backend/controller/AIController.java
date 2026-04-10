package com.finance.backend.controller;

import com.finance.backend.model.Budget;
import com.finance.backend.model.Transaction;
import com.finance.backend.model.User;
import com.finance.backend.repository.BudgetRepository;
import com.finance.backend.repository.TransactionRepository;
import com.finance.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.stream.Collectors;
import com.finance.backend.repository.SavingsRepository;
import java.util.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:4200")
public class AIController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BudgetRepository budgetRepository;
    @Autowired
    private SavingsRepository savingsRepository;

    private User getFirstUser() {
        return userRepository.findAll().stream().findFirst().orElse(null);
    }

    // REAL Spending Prediction using ALL available months
    @GetMapping("/predict")
    public Map<String, Object> getSpendingPrediction() {
        User user = getFirstUser();
        List<Transaction> transactions = transactionRepository.findByUserOrderByDateDesc(user);

        // Calculate monthly expenses from actual transactions
        Map<String, Double> monthlyExpenses = new LinkedHashMap<>();
        for (Transaction t : transactions) {
            if (t.getType().equals("expense")) {
                String month = t.getDate().toString().substring(0, 7);
                monthlyExpenses.put(month, monthlyExpenses.getOrDefault(month, 0.0) + t.getAmount());
            }
        }

        // Use ALL available months
        List<String> months = new ArrayList<>(monthlyExpenses.keySet());
        int totalMonths = months.size();

        double totalExpense = 0;
        for (double amount : monthlyExpenses.values()) {
            totalExpense += amount;
        }

        double avgMonthlyExpense = totalMonths > 0 ? totalExpense / totalMonths : 0;
        double predictedNextMonth = avgMonthlyExpense * 1.05; // 5% increase trend

        // Calculate trend (compare last month vs previous)
        String trend = "stable";
        if (totalMonths >= 2) {
            String lastMonth = months.get(totalMonths - 1);
            String prevMonth = months.get(totalMonths - 2);
            double lastMonthExpense = monthlyExpenses.get(lastMonth);
            double prevMonthExpense = monthlyExpenses.get(prevMonth);
            if (lastMonthExpense > prevMonthExpense) trend = "up";
            else if (lastMonthExpense < prevMonthExpense) trend = "down";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("averageMonthlyExpense", Math.round(avgMonthlyExpense));
        response.put("predictedNextMonthExpense", Math.round(predictedNextMonth));
        response.put("monthsAnalyzed", totalMonths);
        response.put("trend", trend);

        return response;
    }

    // REAL Health Score based on actual income/expenses
    @GetMapping("/health-score")
    public Map<String, Object> getHealthScore() {
        User user = getFirstUser();
        List<Transaction> transactions = transactionRepository.findByUserOrderByDateDesc(user);

        double totalIncome = 0;
        double totalExpense = 0;

        for (Transaction t : transactions) {
            if (t.getType().equals("income")) {
                totalIncome += t.getAmount();
            } else {
                totalExpense += t.getAmount();
            }
        }

        double savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

        // Calculate score based on savings rate
        int score;
        String status;
        if (savingsRate >= 50) {
            score = 100;
            status = "Excellent";
        } else if (savingsRate >= 35) {
            score = 85;
            status = "Great";
        } else if (savingsRate >= 20) {
            score = 70;
            status = "Good";
        } else if (savingsRate >= 10) {
            score = 55;
            status = "Fair";
        } else {
            score = 40;
            status = "Needs Improvement";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("score", score);
        response.put("status", status);
        response.put("savingsRate", Math.round(savingsRate));
        response.put("totalIncome", Math.round(totalIncome));
        response.put("totalExpense", Math.round(totalExpense));

        return response;
    }

    // REAL Recommendations based on budget vs actual spending
    @GetMapping("/recommendations")
    public List<Map<String, String>> getRecommendations() {
        User user = getFirstUser();
        List<Transaction> transactions = transactionRepository.findByUserOrderByDateDesc(user);
        List<Budget> budgets = budgetRepository.findByUser(user);

        // Calculate spending by category (last 30 days)
        Calendar cal = Calendar.getInstance();
        cal.add(Calendar.DATE, -30);
        Date thirtyDaysAgo = cal.getTime();

        Map<String, Double> categorySpending = new HashMap<>();
        for (Transaction t : transactions) {
            if (t.getType().equals("expense")) {
                // Use all transactions for full picture
                categorySpending.put(t.getCategory(),
                        categorySpending.getOrDefault(t.getCategory(), 0.0) + t.getAmount());
            }
        }

        List<Map<String, String>> recommendations = new ArrayList<>();

        // Check each budget category for issues
        for (Budget budget : budgets) {
            double spent = categorySpending.getOrDefault(budget.getCategory(), 0.0);
            double limit = budget.getAmount();
            double percentage = (spent / limit) * 100;

            if (percentage >= 80) {
                Map<String, String> rec = new HashMap<>();
                rec.put("icon", getCategoryIcon(budget.getCategory()));
                rec.put("title", budget.getCategory() + " Budget Alert");

                if (percentage >= 100) {
                    rec.put("description", "You've exceeded your " + budget.getCategory() +
                            " budget by $" + Math.round(spent - limit) +
                            ". Try to reduce spending in this category.");
                } else {
                    rec.put("description", "You've used " + Math.round(percentage) +
                            "% of your " + budget.getCategory() +
                            " budget. $" + Math.round(limit - spent) + " remaining.");
                }
                rec.put("savings", "⚠️ " + Math.round(percentage) + "% used");
                recommendations.add(rec);
            }
        }

        // Add general saving tip if less than 3 recommendations
        if (recommendations.size() < 3) {
            Map<String, String> generalTip = new HashMap<>();
            generalTip.put("icon", "💰");
            generalTip.put("title", "Smart Saving Tip");
            generalTip.put("description", "Try saving 5% more each month. Small increases add up quickly!");
            generalTip.put("savings", "📈 Start today");
            recommendations.add(generalTip);
        }

        return recommendations;
    }

    private String getCategoryIcon(String category) {
        switch(category.toLowerCase()) {
            case "food": return "🍔";
            case "food & dining": return "🍔";
            case "rent": return "🏠";
            case "travel": return "✈️";
            case "entertainment": return "🎬";
            case "shopping": return "🛍️";
            case "utilities": return "💡";
            case "healthcare": return "🏥";
            default: return "💰";
        }
    }
    // Savings Goal Timeline - Uses your actual savings goals from Savings table
    @GetMapping("/goal-timeline")
    public List<Map<String, Object>> getGoalTimeline() {
        User user = getFirstUser();
        List<Transaction> transactions = transactionRepository.findByUserOrderByDateDesc(user);
        List<com.finance.backend.model.Savings> savingsList = savingsRepository.findByUser(user);

        List<Map<String, Object>> timelines = new ArrayList<>();

        // Calculate monthly savings rate
        Map<String, Double> monthlySavings = new LinkedHashMap<>();
        for (Transaction t : transactions) {
            String month = t.getDate().toString().substring(0, 7);
            double amount = t.getType().equals("income") ? t.getAmount() : -t.getAmount();
            monthlySavings.put(month, monthlySavings.getOrDefault(month, 0.0) + amount);
        }

        // Calculate average monthly savings (last 3 months)
        List<String> months = new ArrayList<>(monthlySavings.keySet());
        int size = months.size();
        int monthsToAnalyze = Math.min(3, size);

        double totalSavings = 0;
        for (int i = size - monthsToAnalyze; i < size; i++) {
            totalSavings += monthlySavings.get(months.get(i));
        }
        double avgMonthlySavings = monthsToAnalyze > 0 ? totalSavings / monthsToAnalyze : 0;

        // Calculate for each savings goal
        for (com.finance.backend.model.Savings goal : savingsList) {
            double remaining = goal.getTargetAmount() - goal.getCurrentAmount();
            double monthsNeeded = avgMonthlySavings > 0 ? remaining / avgMonthlySavings : 0;

            Calendar cal = Calendar.getInstance();
            cal.add(Calendar.MONTH, (int) Math.ceil(monthsNeeded));
            String estimatedDate = new java.text.SimpleDateFormat("MMM yyyy").format(cal.getTime());

            Map<String, Object> goalTimeline = new HashMap<>();
            goalTimeline.put("id", goal.getId());
            goalTimeline.put("name", goal.getName());
            goalTimeline.put("targetAmount", Math.round(goal.getTargetAmount()));
            goalTimeline.put("currentAmount", Math.round(goal.getCurrentAmount()));
            goalTimeline.put("remaining", Math.round(remaining));
            goalTimeline.put("progress", goal.getTargetAmount() > 0 ? (goal.getCurrentAmount() / goal.getTargetAmount()) * 100 : 0);
            goalTimeline.put("monthsNeeded", Math.round(monthsNeeded));
            goalTimeline.put("estimatedDate", estimatedDate);
            goalTimeline.put("avgMonthlySavings", Math.round(avgMonthlySavings));

            timelines.add(goalTimeline);
        }

        return timelines;
    }
}