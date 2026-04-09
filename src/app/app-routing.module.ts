import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AiInsightsComponent } from './pages/ai-insights/ai-insights.component';
import { BackupComponent } from './pages/backup/backup.component';
import { FinancialCalendarComponent } from './pages/financial-calendar/financial-calendar.component';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'ai-insights', component: AiInsightsComponent },
  
  
{ path: 'backup', component: BackupComponent },
{ path: 'calendar', component: FinancialCalendarComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})

export class AppRoutingModule { }