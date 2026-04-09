import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = 'http://localhost:8082/api';

  constructor(private http: HttpClient) { }

  // Profile
  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/profile`);
  }

  updateProfile(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/profile`, data);
  }

  // Transactions
  getTransactions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/transactions`);
  }

  addTransaction(transaction: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/transactions`, transaction);
  }

  deleteTransaction(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/transactions/${id}`);
  }

  // Budgets
  getBudgets(): Observable<any> {
    return this.http.get(`${this.apiUrl}/budgets`);
  }

  addBudget(budget: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/budgets`, budget);
  }

  deleteBudget(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/budgets/${id}`);
  }

  // Savings
  getSavings(): Observable<any> {
    return this.http.get(`${this.apiUrl}/savings`);
  }

  addSavings(savings: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/savings`, savings);
  }

  deleteSavings(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/savings/${id}`);
  }

  addMoneyToSavings(id: number, amount: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/savings/${id}/add?amount=${amount}`, null);
  }

  // AI Features
  getAIPredictions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/ai/predict`);
  }

  getHealthScore(): Observable<any> {
    return this.http.get(`${this.apiUrl}/ai/health-score`);
  }

  getRecommendations(): Observable<any> {
    return this.http.get(`${this.apiUrl}/ai/recommendations`);
  }
getGoalTimeline(): Observable<any> {
  return this.http.get(`${this.apiUrl}/ai/goal-timeline`);
}
// Backup
exportBackup(): Observable<Blob> {
  return this.http.get(`${this.apiUrl}/backup/export`, { responseType: 'blob' });
}

importBackup(file: File): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);
  return this.http.post(`${this.apiUrl}/backup/import`, formData);
}

backupToGoogleDrive(): Observable<any> {
  return this.http.post(`${this.apiUrl}/backup/google-drive`, {});
}

backupToDropbox(): Observable<any> {
  return this.http.post(`${this.apiUrl}/backup/dropbox`, {});
}
askGemini(question: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/chat/ask`, { question });
}

}