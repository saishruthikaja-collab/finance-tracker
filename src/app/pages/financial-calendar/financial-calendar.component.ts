import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-financial-calendar',
  templateUrl: './financial-calendar.component.html',
  styleUrls: ['./financial-calendar.component.css']
})
export class FinancialCalendarComponent implements OnInit {
  currentDate = new Date();
  currentMonth = 0;
  currentYear = 0;
  currentMonthName = '';
  calendarDays: any[] = [];
  transactions: any[] = [];
  
  monthTotalIncome = 0;
  monthTotalExpense = 0;
  daysWithSpending = 0;

  months = ['January', 'February', 'March', 'April', 'May', 'June', 
            'July', 'August', 'September', 'October', 'November', 'December'];

  constructor(private profileService: ProfileService) {}

  ngOnInit() {
    const now = new Date();
    this.currentMonth = now.getMonth();
    this.currentYear = now.getFullYear();
    this.currentMonthName = this.months[this.currentMonth];
    this.loadTransactions();
  }

  loadTransactions() {
    this.profileService.getTransactions().subscribe({
      next: (res) => {
        this.transactions = res || [];
        this.generateCalendar();
        this.calculateSummary();
      },
      error: (err) => console.error(err)
    });
  }

generateCalendar() {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    this.calendarDays = [];
    const today = new Date();
    
    // Get month transactions
    const monthTransactions = this.transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === this.currentMonth && date.getFullYear() === this.currentYear;
    });
    
    // Group transactions by day with categories
    const transactionsByDay: any = {};
    monthTransactions.forEach(t => {
        const day = new Date(t.date).getDate();
        if (!transactionsByDay[day]) {
            transactionsByDay[day] = { 
                income: 0, 
                expense: 0, 
                transactions: [],
                expenseCategories: {},
                incomeCategories: {}
            };
        }
        if (t.type === 'income') {
            transactionsByDay[day].income += t.amount;
            // Track income category
            if (!transactionsByDay[day].incomeCategories[t.category]) {
                transactionsByDay[day].incomeCategories[t.category] = 0;
            }
            transactionsByDay[day].incomeCategories[t.category] += t.amount;
        } else {
            transactionsByDay[day].expense += t.amount;
            // Track expense category
            if (!transactionsByDay[day].expenseCategories[t.category]) {
                transactionsByDay[day].expenseCategories[t.category] = 0;
            }
            transactionsByDay[day].expenseCategories[t.category] += t.amount;
        }
        transactionsByDay[day].transactions.push(t);
    });
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDay; i++) {
        this.calendarDays.push({ empty: true });
    }
    
    // Category colors
    const expenseColors: any = {
        'Food': '#ff6b6b',
        'Rent': '#4ecdc4',
        'Travel': '#45b7d1',
        'Entertainment': '#f9ca24',
        'Shopping': '#f0932b',
        'Utilities': '#6c5ce7',
        'Healthcare': '#a29bfe',
        'Other': '#95a5a6'
    };
    
    const incomeColors: any = {
        'Salary': '#00b894',
        'Freelance': '#00cec9',
        'Investment': '#0984e3',
        'Gift': '#fd79a8',
        'Other': '#95a5a6'
    };
    
    // Add days of the month
    for (let d = 1; d <= daysInMonth; d++) {
        const dayData = transactionsByDay[d] || { 
            income: 0, 
            expense: 0, 
            transactions: [],
            expenseCategories: {},
            incomeCategories: {}
        };
        const isToday = today.getDate() === d && 
                        today.getMonth() === this.currentMonth && 
                        today.getFullYear() === this.currentYear;
        
        // Convert expense categories to array
        const expenseCategoriesList = Object.keys(dayData.expenseCategories).map(cat => ({
            name: cat,
            amount: dayData.expenseCategories[cat],
            color: expenseColors[cat] || '#95a5a6',
            type: 'expense'
        }));
        
        // Convert income categories to array
        const incomeCategoriesList = Object.keys(dayData.incomeCategories).map(cat => ({
            name: cat,
            amount: dayData.incomeCategories[cat],
            color: incomeColors[cat] || '#00b894',
            type: 'income'
        }));
        
        // Combine both
        const allCategories = [...expenseCategoriesList, ...incomeCategoriesList];
        
        this.calendarDays.push({
            date: d,
            totalIncome: dayData.income,
            totalExpense: dayData.expense,
            hasIncome: dayData.income > 0,
            hasExpense: dayData.expense > 0,
            transactions: dayData.transactions,
            categories: allCategories,
            isToday: isToday
        });
    }
}

  calculateSummary() {
    const monthTransactions = this.transactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === this.currentMonth && date.getFullYear() === this.currentYear;
    });
    
    this.monthTotalIncome = monthTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    this.monthTotalExpense = monthTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    
    const daysWith = new Set();
    monthTransactions.forEach(t => {
      daysWith.add(new Date(t.date).getDate());
    });
    this.daysWithSpending = daysWith.size;
  }

  prevMonth() {
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.currentMonthName = this.months[this.currentMonth];
    this.generateCalendar();
    this.calculateSummary();
  }

  nextMonth() {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    this.currentMonthName = this.months[this.currentMonth];
    this.generateCalendar();
    this.calculateSummary();
  }

  goToToday() {
    const today = new Date();
    this.currentMonth = today.getMonth();
    this.currentYear = today.getFullYear();
    this.currentMonthName = this.months[this.currentMonth];
    this.generateCalendar();
    this.calculateSummary();
  }
}