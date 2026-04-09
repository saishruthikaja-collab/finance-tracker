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
  editName = '';
  editEmail = '';
  editIncome = 0;
  editGoal = 0;
  
  // Transactions
  transactions: any[] = [];
  totalIncome = 0;
  totalExpense = 0;
  newTransaction = { type: 'expense', amount: 0, category: '', description: '', date: new Date().toISOString().split('T')[0] };
  allCategories = ['Food', 'Rent', 'Travel', 'Entertainment', 'Shopping', 'Utilities', 'Healthcare', 'Salary', 'Freelance', 'Investment', 'Gift'];
  
  // Search and Filter
  searchText: string = '';
  filterType: string = 'all';
  startDate: string = '';
  endDate: string = '';
  
  // Budget
  budgets: any[] = [];
  newBudget = { category: 'Food', amount: 0 };
  budgetCategories = ['Food', 'Rent', 'Travel', 'Entertainment', 'Shopping', 'Utilities', 'Healthcare', 'Education'];
  
  // Savings
  savings: any[] = [];
  newSavings = { name: '', targetAmount: 0, currentAmount: 0, targetDate: '' };
  
  // Forum
  forumPosts: any[] = [];
  newPost = { title: '', content: '' };
  showCommentBox: { [key: number]: boolean } = {};
  newComment: { [key: number]: string } = {};
  
  // Dashboard Features
  recentTransactions: any[] = [];
  topCategory = { name: 'No data', amount: 0, percentage: 0 };
  budgetsOnTrack = 0;
  exceededBudgets: any[] = [];
  
  // AI Features
  aiPredictions: any = {};
  aiLoading = false;
  healthScore: any = {};
  recommendations: any[] = [];
  recommendationsLoading = false;

goalTimelines: any[] = [];
goalTimelinesLoading = false;

  // Chart instances
  incomeExpenseChart: any;
  expenseChart: any;
  pieChart: any;

  constructor(private profileService: ProfileService) {}

  ngOnInit() {
    document.body.classList.remove('auth-page');
    document.body.classList.add('dashboard-page');
    this.email = localStorage.getItem('email') || '';
    this.loadProfile();
    this.loadTransactions();
    this.loadBudgets();
    this.loadSavings();
    this.loadForumPosts();
    this.loadAIPredictions();
    this.loadHealthScore();
    this.loadRecommendations();
    this.loadGoalTimelines();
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
    this.recentTransactions = [...this.transactions].slice(0, 5);
    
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
    this.email = 'shruthi@financetracker.com';
    this.userName = 'Shruthi';
    this.monthlyIncome = 6500;
    this.savingsGoal = 50000;
    this.editIncome = this.monthlyIncome;
    this.editGoal = this.savingsGoal;
  }

  loadTransactions() {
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
          return { ...budget, spent: spent };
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

  loadForumPosts() {
    this.forumPosts = [
      { 
        id: 1, 
        user: 'John', 
        title: 'Best way to save money?', 
        content: 'I save 20% of my income every month using the 50/30/20 rule. It changed my life!',
        likes: 15, 
        comments: 3,
        commentsList: [
          { user: 'Sarah', content: 'Great advice! I follow this too.' },
          { user: 'Mike', content: 'Thanks for sharing!' }
        ],
        createdAt: '2026-04-01'
      },
      { 
        id: 2, 
        user: 'Sarah', 
        title: 'Budgeting tips for beginners', 
        content: 'Start with tracking every expense for a month. You will be surprised where your money goes!',
        likes: 22, 
        comments: 5,
        commentsList: [
          { user: 'John', content: 'Tracking really helps!' }
        ],
        createdAt: '2026-04-02'
      },
      { 
        id: 3, 
        user: 'Mike', 
        title: 'How I saved $10,000', 
        content: 'I cut down on eating out and started cooking at home. Saved $300/month easily.',
        likes: 18, 
        comments: 7,
        commentsList: [],
        createdAt: '2026-04-03'
      }
    ];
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
    this.monthlyIncome = this.editIncome;
    this.savingsGoal = this.editGoal;
    this.showEdit = false;
    alert('Profile saved successfully!');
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
        alert('Transaction added!');
      },
      error: (err) => console.error(err)
    });
  }

  deleteTransaction(index: number) {
    const transaction = this.transactions[index];
    const transactionId = transaction.id;
    
    if (!transactionId) {
      alert('Please refresh the page and try again');
      return;
    }
    
    if (confirm(`Delete ${transaction.category} - $${transaction.amount}?`)) {
      this.profileService.deleteTransaction(transactionId).subscribe({
        next: () => {
          this.loadTransactions();
          alert('Transaction deleted!');
        },
        error: (err) => {
          console.error(err);
          alert('Error deleting transaction');
        }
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
        alert('Budget added!');
      },
      error: (err) => alert('Error adding budget')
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
        currentAmount: this.newSavings.currentAmount || 0,
        targetDate: this.newSavings.targetDate || new Date().toISOString().split('T')[0]
    };
    
    this.profileService.addSavings(savings).subscribe({
        next: (res) => {
            this.savings.push(res);
            this.newSavings = { name: '', targetAmount: 0, currentAmount: 0, targetDate: '' };
            alert('Savings goal added!');
        },
        error: (err) => alert('Error adding savings goal')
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

  addToSavings(id: number, index: number) {
    const amount = prompt('Enter amount to add:');
    if (amount && !isNaN(Number(amount)) && Number(amount) > 0) {
      this.profileService.addMoneyToSavings(id, Number(amount)).subscribe({
        next: (res) => {
          this.savings[index].currentAmount = res.currentAmount;
          alert('Money added!');
          this.refreshCharts();
        },
        error: (err) => alert('Error adding money')
      });
    }
  }

  addForumPost() {
    if (!this.newPost.title || !this.newPost.content) {
      alert('Enter title and content');
      return;
    }
    
    const newPost = {
      id: Date.now(),
      user: this.userName || this.email.split('@')[0],
      title: this.newPost.title,
      content: this.newPost.content,
      likes: 0,
      comments: 0,
      commentsList: [],
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    this.forumPosts.unshift(newPost);
    this.newPost = { title: '', content: '' };
    alert('Post created!');
  }

  likePost(index: number) {
    this.forumPosts[index].likes++;
  }

  toggleComments(index: number) {
    this.showCommentBox[index] = !this.showCommentBox[index];
  }

  addComment(postId: number, postIndex: number) {
    const comment = this.newComment[postIndex];
    if (!comment) {
      alert('Enter a comment');
      return;
    }
    
    if (!this.forumPosts[postIndex].commentsList) {
      this.forumPosts[postIndex].commentsList = [];
    }
    
    this.forumPosts[postIndex].commentsList.push({
      user: this.userName || this.email.split('@')[0],
      content: comment
    });
    this.forumPosts[postIndex].comments++;
    this.newComment[postIndex] = '';
    alert('Comment added!');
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
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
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
        data: { labels: monthLabels, datasets: [{ label: 'Monthly Expenses ($)', data: expenseData, backgroundColor: '#ff4757' }] },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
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
        data: { labels: labels, datasets: [{ data: data, backgroundColor: colors.slice(0, labels.length) }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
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
loadGoalTimelines() {
  this.goalTimelinesLoading = true;
  this.profileService.getGoalTimeline().subscribe({
    next: (res) => {
      this.goalTimelines = res;
      this.goalTimelinesLoading = false;
    },
    error: (err) => {
      console.error(err);
      this.goalTimelinesLoading = false;
    }
  });
}
  loadAIPredictions() {
    this.aiLoading = true;
    this.profileService.getAIPredictions().subscribe({
      next: (res) => {
        this.aiPredictions = res;
        this.aiLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.aiLoading = false;
      }
    });
  }

  loadHealthScore() {
    this.profileService.getHealthScore().subscribe({
      next: (res) => {
        this.healthScore = res;
      },
      error: (err) => console.error(err)
    });
  }

  loadRecommendations() {
    this.recommendationsLoading = true;
    this.profileService.getRecommendations().subscribe({
      next: (res) => {
        this.recommendations = res;
        this.recommendationsLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.recommendationsLoading = false;
      }
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    window.location.href = '/login';
  }
}