import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email = '';
  password = '';
  rememberMe = false;
  loading = false;
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.loading = true;
    this.errorMessage = '';
    
    this.authService.login({ email: this.email, password: this.password })
      .subscribe({
        next: (res) => {
          if (this.rememberMe) {
            localStorage.setItem('token', res.token);
            localStorage.setItem('email', res.email);
          } else {
            sessionStorage.setItem('token', res.token);
            sessionStorage.setItem('email', res.email);
          }
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Login failed. Please try again.';
          this.loading = false;
        }
      });
  }

  forgotPassword() {
    alert('Password reset link will be sent to your email. (Demo feature)');
  }

  socialLogin(provider: string) {
    alert(`Login with ${provider} will be implemented soon!`);
  }
}