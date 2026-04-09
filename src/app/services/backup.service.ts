import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BackupService {
  private apiUrl = 'http://localhost:8082/api';

  constructor(private http: HttpClient) { }

  // Export backup
  exportBackup(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/backup/export`, { responseType: 'blob' });
  }

  // Import backup
  importBackup(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/backup/import`, formData);
  }

  // Google Drive backup
  backupToGoogleDrive(): Observable<any> {
    return this.http.post(`${this.apiUrl}/backup/google-drive`, {});
  }

  // Dropbox backup
  backupToDropbox(): Observable<any> {
    return this.http.post(`${this.apiUrl}/backup/dropbox`, {});
  }
}