import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = 'http://localhost:8081/api';

  constructor(private http: HttpClient) { }

  // Profile
  getProfile(): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.get(`${this.apiUrl}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  updateProfile(monthlyIncome: number, savingsGoal: number): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.put(`${this.apiUrl}/profile`, null, {
      headers: { Authorization: `Bearer ${token}` },
      params: { monthlyIncome, savingsGoal }
    });
  }

  // Transactions
  addTransaction(transaction: any): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.post(`${this.apiUrl}/transactions`, transaction, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  getTransactions(): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.get(`${this.apiUrl}/transactions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  deleteTransaction(id: number): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.delete(`${this.apiUrl}/transactions/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  // Budgets
  addBudget(budget: any): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.post(`${this.apiUrl}/budgets`, budget, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  getBudgets(): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.get(`${this.apiUrl}/budgets`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  deleteBudget(id: number): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.delete(`${this.apiUrl}/budgets/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  // Savings
  addSavings(savings: any): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.post(`${this.apiUrl}/savings`, savings, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  getSavings(): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.get(`${this.apiUrl}/savings`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  addMoneyToSavings(id: number, amount: number): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.put(`${this.apiUrl}/savings/${id}/add?amount=${amount}`, null, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  deleteSavings(id: number): Observable<any> {
    const token = localStorage.getItem('token');
    return this.http.delete(`${this.apiUrl}/savings/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
}