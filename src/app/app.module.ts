import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';  // ← ADD THIS
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { BackupComponent } from './pages/backup/backup.component';
import { ChatbotComponent } from './pages/chatbot/chatbot.component';
import { FinancialCalendarComponent } from './pages/financial-calendar/financial-calendar.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    SignupComponent,
    DashboardComponent,
    BackupComponent,
    ChatbotComponent,
    FinancialCalendarComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,        // ← ADD THIS
    HttpClientModule     // ← ADD THIS
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }