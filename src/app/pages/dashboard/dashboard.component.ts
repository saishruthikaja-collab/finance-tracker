import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../../services/profile.service';
import jsPDF from 'jspdf';

declare var Chart: any;

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  userName = '';
  email = localStorage.getItem('email') || '';
  activeTab = 'dashboard';
  
  // Profile
  monthlyIncome = 0;
  savingsGoal = 0;
  showEdit = false;
  editIncome = 0;
  editGoal = 0;
  
  // Transactions
  transactions: any[] = [];
  totalIncome = 0;
  totalExpense = 0;
  newTransaction = { type: 'expense', amount: 0, category: '', description: '', date: new Date().toISOString().split('T')[0] };
  allCategories = ['Food', 'Rent', 'Travel', 'Entertainment', 'Shopping', 'Utilities', 'Healthcare', 'Salary', 'Freelance', 'Gift'];
  
  // Search and Filter
  searchText: string = '';
  filterType: string = 'all';
  startDate: string = '';
  endDate: string = '';
  
  // Budget
  budgets: any[] = [];
  newBudget = { category: 'Food', amount: 0 };
  budgetCategories = ['Food', 'Rent', 'Travel', 'Entertainment', 'Shopping', 'Utilities', 'Healthcare'];
  
  // Savings
  savings: any[] = [];
  newSavings = { name: '', targetAmount: 0, currentAmount: 0 };
  
  // Forum
  forumPosts: any[] = [
    { id: 1, user: 'John', title: 'Best way to save money?', content: 'I save 20% of my income every month using the 50/30/20 rule.', likes: 15, comments: 3 },
    { id: 2, user: 'Sarah', title: 'Budgeting tips for beginners', content: 'Start with tracking every expense for a month.', likes: 22, comments: 5 },
    { id: 3, user: 'Mike', title: 'How I saved $10,000', content: 'I cut down on eating out and started cooking at home.', likes: 18, comments: 7 }
  ];
  newPost = { title: '', content: '' };
  
  // Dashboard Features
  recentTransactions: any[] = [];
  topCategory = { name: 'No data', amount: 0, percentage: 0 };
  budgetsOnTrack = 0;
  exceededBudgets: any[] = [];
  
  // Chart instances
  incomeExpenseChart: any;
  expenseChart: any;
  pieChart: any;

  constructor(private profileService: ProfileService) {}

  ngOnInit() {
    document.body.classList.remove('auth-page');
    document.body.classList.add('dashboard-page');
    this.loadProfile();
    this.loadTransactions();
    this.loadBudgets();
    this.loadSavings();
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.loadIncomeExpenseChart();
      this.loadExpenseChart();
      this.loadPieChart();
    }, 500);
  }

  // Filtered Transactions
  get filteredTransactions() {
    let filtered = [...this.transactions];
    
    if (this.searchText) {
      filtered = filtered.filter(t => 
        t.category.toLowerCase().includes(this.searchText.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(this.searchText.toLowerCase()))
      );
    }
    
    if (this.filterType !== 'all') {
      filtered = filtered.filter(t => t.type === this.filterType);
    }
    
    if (this.startDate) {
      filtered = filtered.filter(t => t.date >= this.startDate);
    }
    if (this.endDate) {
      filtered = filtered.filter(t => t.date <= this.endDate);
    }
    
    return filtered;
  }

  get budgetProgressPercentage() {
    if (this.budgets.length === 0) return 0;
    return (this.budgetsOnTrack / this.budgets.length) * 100;
  }

  clearFilters() {
    this.searchText = '';
    this.filterType = 'all';
    this.startDate = '';
    this.endDate = '';
  }

  calculateDashboardStats() {
    // Recent Transactions (last 5)
    this.recentTransactions = [...this.transactions].slice(0, 5);
    
    // Top Spending Category
    const categoryTotals: { [key: string]: number } = {};
    for (let i = 0; i < this.transactions.length; i++) {
      const t = this.transactions[i];
      if (t.type === 'expense') {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    }
    
    let maxCategory = '';
    let maxAmount = 0;
    let totalExpense = 0;
    
    for (const cat in categoryTotals) {
      totalExpense += categoryTotals[cat];
      if (categoryTotals[cat] > maxAmount) {
        maxAmount = categoryTotals[cat];
        maxCategory = cat;
      }
    }
    
    this.topCategory = {
      name: maxCategory || 'No expenses',
      amount: maxAmount,
      percentage: totalExpense > 0 ? (maxAmount / totalExpense) * 100 : 0
    };
    
    // Budget Status
    this.budgetsOnTrack = 0;
    this.exceededBudgets = [];
    for (let i = 0; i < this.budgets.length; i++) {
      const b = this.budgets[i];
      if (b.spent <= b.amount) {
        this.budgetsOnTrack++;
      } else {
        this.exceededBudgets.push(b);
      }
    }
  }

  loadProfile() {
    this.profileService.getProfile().subscribe({
      next: (res) => {
        this.userName = res.name || this.email.split('@')[0];
        this.monthlyIncome = res.monthlyIncome || 0;
        this.savingsGoal = res.savingsGoal || 0;
        this.editIncome = this.monthlyIncome;
        this.editGoal = this.savingsGoal;
      },
      error: (err) => console.error(err)
    });
  }

  loadTransactions() {
    console.error(`load transactions called`)
    this.profileService.getTransactions().subscribe({
      next: (res) => {
        this.transactions = res || [];
        this.calculateTotals();
        this.calculateDashboardStats();
        this.loadBudgets();
        setTimeout(() => {
          this.loadIncomeExpenseChart();
          this.loadExpenseChart();
          this.loadPieChart();
        }, 200);
      },
      error: (err) => console.error(err)
    });
  }

  loadBudgets() {
    this.profileService.getBudgets().subscribe({
      next: (res) => {
        const budgetsWithSpent = (res || []).map((budget: any) => {
          let spent = 0;
          for (let i = 0; i < this.transactions.length; i++) {
            const t = this.transactions[i];
            if (t.type === 'expense' && t.category === budget.category) {
              spent += t.amount;
            }
          }
          return {
            ...budget,
            spent: spent
          };
        });
        this.budgets = budgetsWithSpent;
        this.calculateDashboardStats();
      },
      error: (err) => console.error('Error loading budgets:', err)
    });
  }

  loadSavings() {
    this.profileService.getSavings().subscribe({
      next: (res) => {
        this.savings = res || [];
      },
      error: (err) => console.error('Error loading savings:', err)
    });
  }

  calculateTotals() {
    let incomeSum = 0;
    let expenseSum = 0;
    
    for (let i = 0; i < this.transactions.length; i++) {
      if (this.transactions[i].type === 'income') {
        incomeSum += this.transactions[i].amount;
      } else {
        expenseSum += this.transactions[i].amount;
      }
    }
    
    this.totalIncome = incomeSum;
    this.totalExpense = expenseSum;
  }

  updateProfile() {
    this.profileService.updateProfile(this.editIncome, this.editGoal).subscribe({
      next: () => {
        this.monthlyIncome = this.editIncome;
        this.savingsGoal = this.editGoal;
        this.showEdit = false;
        alert('Profile updated!');
      },
      error: (err) => alert('Error updating profile')
    });
  }

  addTransaction() {
    if (!this.newTransaction.amount || !this.newTransaction.category) {
      alert('Enter amount and category');
      return;
    }
    
    const transaction = {
      type: this.newTransaction.type,
      amount: Number(this.newTransaction.amount),
      category: this.newTransaction.category,
      description: this.newTransaction.description || '',
      date: this.newTransaction.date || new Date().toISOString().split('T')[0]
    };
    
    this.profileService.addTransaction(transaction).subscribe({
      next: (res) => {
        this.transactions.unshift(res);
        this.calculateTotals();
        this.calculateDashboardStats();
        this.loadBudgets();
        this.refreshCharts();
        this.newTransaction = { type: 'expense', amount: 0, category: '', description: '', date: new Date().toISOString().split('T')[0] };
        alert('Transaction saved!');
      },
      error: (err) => console.error(err)
    });
  }

  deleteTransaction(index: number) {
    if (confirm('Are you sure you want to delete this transaction?')) {
      const transactionId = this.transactions[index].id;
      this.profileService.deleteTransaction(transactionId).subscribe({
        next: () => {
          this.transactions.splice(index, 1);
          this.calculateTotals();
          this.calculateDashboardStats();
          this.loadBudgets();
          this.refreshCharts();
          alert('Transaction deleted!');
        },
        error: (err) => alert('Error deleting transaction')
      });
    }
  }

  addBudget() {
    if (!this.newBudget.amount || !this.newBudget.category) {
      alert('Enter budget amount and category');
      return;
    }
    
    const budget = {
      category: this.newBudget.category,
      amount: this.newBudget.amount,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      spent: 0
    };
    
    this.profileService.addBudget(budget).subscribe({
      next: (res) => {
        this.budgets.push({ ...res, spent: 0 });
        this.newBudget = { category: 'Food', amount: 0 };
        this.calculateDashboardStats();
        alert('Budget saved!');
      },
      error: (err) => alert('Error saving budget')
    });
  }

  deleteBudget(index: number) {
    if (confirm('Delete this budget?')) {
      const budgetId = this.budgets[index].id;
      this.profileService.deleteBudget(budgetId).subscribe({
        next: () => {
          this.budgets.splice(index, 1);
          this.calculateDashboardStats();
          alert('Budget deleted!');
        },
        error: (err) => alert('Error deleting budget')
      });
    }
  }

  addSavings() {
    if (!this.newSavings.name || !this.newSavings.targetAmount) {
      alert('Enter savings name and target amount');
      return;
    }
    
    const savings = {
      name: this.newSavings.name,
      targetAmount: this.newSavings.targetAmount,
      currentAmount: 0,
      targetDate: new Date().toISOString().split('T')[0]
    };
    
    this.profileService.addSavings(savings).subscribe({
      next: (res) => {
        this.savings.push(res);
        this.newSavings = { name: '', targetAmount: 0, currentAmount: 0 };
        alert('Savings goal saved!');
      },
      error: (err) => alert('Error saving savings goal')
    });
  }

  deleteSavings(index: number) {
    if (confirm('Delete this savings goal?')) {
      const savingsId = this.savings[index].id;
      this.profileService.deleteSavings(savingsId).subscribe({
        next: () => {
          this.savings.splice(index, 1);
          alert('Savings goal deleted!');
        },
        error: (err) => alert('Error deleting savings goal')
      });
    }
  }

  addToSavings(index: number) {
    const amount = prompt('Enter amount to add to ' + this.savings[index].name + ':');
    if (amount && !isNaN(Number(amount)) && Number(amount) > 0) {
      const savingsId = this.savings[index].id;
      this.profileService.addMoneyToSavings(savingsId, Number(amount)).subscribe({
        next: (res) => {
          this.savings[index].currentAmount = res.currentAmount;
          alert('Added $' + amount + ' to ' + this.savings[index].name + '!');
          this.refreshCharts();
        },
        error: (err) => alert('Error adding money')
      });
    } else {
      alert('Please enter a valid amount');
    }
  }

  addForumPost() {
    if (!this.newPost.title || !this.newPost.content) {
      alert('Enter title and content');
      return;
    }
    this.forumPosts.unshift({
      id: Date.now(),
      user: this.userName || this.email.split('@')[0],
      title: this.newPost.title,
      content: this.newPost.content,
      likes: 0,
      comments: 0
    });
    this.newPost = { title: '', content: '' };
  }

  likePost(index: number) {
    this.forumPosts[index].likes++;
  }

  exportToPDF() {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Transaction Report', 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
    doc.text(`Total Income: $${this.totalIncome}`, 14, 40);
    doc.text(`Total Expenses: $${this.totalExpense}`, 14, 48);
    doc.text(`Balance: $${this.totalIncome - this.totalExpense}`, 14, 56);
    
    let y = 70;
    doc.setFontSize(10);
    doc.text('Date', 14, y);
    doc.text('Category', 50, y);
    doc.text('Description', 90, y);
    doc.text('Amount', 150, y);
    doc.text('Type', 180, y);
    
    y += 6;
    doc.line(14, y, 200, y);
    y += 6;
    
    this.transactions.slice(0, 20).forEach(t => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(t.date || new Date(t.date).toLocaleDateString(), 14, y);
      doc.text(t.category, 50, y);
      doc.text((t.description || '').substring(0, 20), 90, y);
      doc.text(`$${t.amount}`, 150, y);
      doc.text(t.type, 180, y);
      y += 8;
    });
    
    doc.save(`transactions_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  loadIncomeExpenseChart() {
    const canvas = document.getElementById('incomeExpenseChart');
    if (canvas && typeof Chart !== 'undefined') {
      if (this.incomeExpenseChart) this.incomeExpenseChart.destroy();
      
      this.incomeExpenseChart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: ['Income', 'Expenses'],
          datasets: [{
            label: 'Amount ($)',
            data: [this.totalIncome, this.totalExpense],
            backgroundColor: ['#48bb78', '#ff4757']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true } }
        }
      });
    }
  }

  loadExpenseChart() {
    const canvas = document.getElementById('expenseChart');
    if (canvas && typeof Chart !== 'undefined') {
      if (this.expenseChart) this.expenseChart.destroy();
      
      const monthlyExpense: { [key: string]: number } = {};
      
      for (let i = 0; i < this.transactions.length; i++) {
        const t = this.transactions[i];
        if (t.type === 'expense' && t.date) {
          const month = t.date.substring(0, 7);
          monthlyExpense[month] = (monthlyExpense[month] || 0) + t.amount;
        }
      }
      
      const months = Object.keys(monthlyExpense).sort();
      const expenseData = months.map(m => monthlyExpense[m]);
      
      const monthLabels = months.map(m => {
        const [year, month] = m.split('-');
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return monthNames[parseInt(month) - 1];
      });
      
      this.expenseChart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: monthLabels,
          datasets: [{
            label: 'Monthly Expenses ($)',
            data: expenseData,
            backgroundColor: '#ff4757'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true } }
        }
      });
    }
  }

  loadPieChart() {
    const canvas = document.getElementById('pieChart');
    if (canvas && typeof Chart !== 'undefined') {
      if (this.pieChart) this.pieChart.destroy();
      
      const categorySpending: { [key: string]: number } = {};
      
      for (let i = 0; i < this.transactions.length; i++) {
        const t = this.transactions[i];
        if (t.type === 'expense') {
          categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
        }
      }
      
      const labels = Object.keys(categorySpending);
      const data = labels.map(l => categorySpending[l]);
      const colors = ['#ff4757', '#ff6b81', '#ffa502', '#eccc68', '#2ed573', '#1e90ff', '#3742fa', '#f368e0'];
      
      this.pieChart = new Chart(canvas, {
        type: 'pie',
        data: {
          labels: labels,
          datasets: [{
            data: data,
            backgroundColor: colors.slice(0, labels.length)
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'right' } }
        }
      });
    }
  }

  refreshCharts() {
    this.loadIncomeExpenseChart();
    this.loadExpenseChart();
    this.loadPieChart();
  }

  onTabChange(tab: string) {
    this.activeTab = tab;
    if (tab === 'charts') {
      setTimeout(() => {
        this.loadIncomeExpenseChart();
        this.loadExpenseChart();
        this.loadPieChart();
      }, 200);
    }
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    window.location.href = '/login';
  }
}