import { Component } from '@angular/core';
import { BackupService } from '../../services/backup.service';

@Component({
  selector: 'app-backup',
  templateUrl: './backup.component.html',
  styleUrls: ['./backup.component.css']
})
export class BackupComponent {
  loading = false;
  message = '';
  messageType = '';

  constructor(private backupService: BackupService) {}

  exportBackup() {
    this.loading = true;
    this.backupService.exportBackup().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `finance_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.showMessage('Backup exported successfully!', 'success');
        this.loading = false;
      },
      error: () => {
        this.showMessage('Export failed', 'error');
        this.loading = false;
      }
    });
  }

  importBackup(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.loading = true;
    this.backupService.importBackup(file).subscribe({
      next: () => {
        this.showMessage('Backup imported successfully!', 'success');
        this.loading = false;
        setTimeout(() => window.location.reload(), 1500);
      },
      error: () => {
        this.showMessage('Import failed', 'error');
        this.loading = false;
      }
    });
  }

  backupToGoogleDrive() {
    this.loading = true;
    this.backupService.backupToGoogleDrive().subscribe({
      next: () => {
        this.showMessage('Backed up to Google Drive!', 'success');
        this.loading = false;
      },
      error: () => {
        this.showMessage('Google Drive backup failed', 'error');
        this.loading = false;
      }
    });
  }

  backupToDropbox() {
    this.loading = true;
    this.backupService.backupToDropbox().subscribe({
      next: () => {
        this.showMessage('Backed up to Dropbox!', 'success');
        this.loading = false;
      },
      error: () => {
        this.showMessage('Dropbox backup failed', 'error');
        this.loading = false;
      }
    });
  }

  showMessage(msg: string, type: string) {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }
}