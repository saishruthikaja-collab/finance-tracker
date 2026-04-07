import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = 'http://localhost:8082/api';

  constructor(private http: HttpClient) { }

  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/profile`);
  }

  updateProfile(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/profile`, data);
  }

  addTransaction(transaction: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/transactions`, transaction);
  }

  getTransactions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/transactions`);
  }

  deleteTransaction(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/transactions/${id}`);
  }

  addBudget(budget: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/budgets`, budget);
  }

  getBudgets(): Observable<any> {
    return this.http.get(`${this.apiUrl}/budgets`);
  }

  deleteBudget(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/budgets/${id}`);
  }

  addSavings(savings: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/savings`, savings);
  }

  getSavings(): Observable<any> {
    return this.http.get(`${this.apiUrl}/savings`);
  }

  addMoneyToSavings(id: number, amount: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/savings/${id}/add?amount=${amount}`, null);
  }

  deleteSavings(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/savings/${id}`);
  }
}