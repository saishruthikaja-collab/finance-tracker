import { Component, ElementRef, ViewChild, OnInit } from '@angular/core';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit {
  chatMessages: any[] = [];
  userQuestion = '';
  chatLoading = false;

  @ViewChild('chatMessagesContainer') private chatContainer!: ElementRef;

  constructor(private profileService: ProfileService) {}

  ngOnInit() {
    this.addWelcomeMessage();
  }

  addWelcomeMessage() {
    this.chatMessages.push({
      text: 'Hi! I am your AI Finance Assistant. Ask me anything about finance!',
      isUser: false,
      time: this.getCurrentTime()
    });
  }

  getCurrentTime() {
    const now = new Date();
    return `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
  }

  sendMessage() {
    if (!this.userQuestion.trim()) return;

    this.chatMessages.push({
      text: this.userQuestion,
      isUser: true,
      time: this.getCurrentTime()
    });

    const question = this.userQuestion;
    this.userQuestion = '';
    this.chatLoading = true;

    setTimeout(() => {
      this.getBotResponse(question);
    }, 300);
  }

  getBotResponse(question: string) {
    // Use rule-based answers only (no API call)
    let answer = this.getSimpleAnswer(question);
    
    this.chatMessages.push({
        text: answer,
        isUser: false,
        time: this.getCurrentTime()
    });
    this.chatLoading = false;
    this.scrollToBottom();
}

// Remove the API call completely

  getSimpleAnswer(question: string): string {
    const q = question.toLowerCase();
    
    if (q.includes('save money') || q.includes('saving') || q.includes('save')) {
        return "Here are 3 tips to save money: 1) Track your expenses, 2) Cut unnecessary subscriptions, 3) Cook at home instead of eating out.";
    }
    if (q.includes('budget') || q.includes('budgeting')) {
        return "A good budget follows the 50/30/20 rule: 50% for needs, 30% for wants, 20% for savings. You can set budgets in our Budget tab!";
    }
    if (q.includes('invest') || q.includes('investing') || q.includes('stock')) {
        return "For beginners, start with low-cost index funds or mutual funds. Always do research and consider consulting a financial advisor.";
    }
    if (q.includes('emergency fund') || q.includes('emergency')) {
        return "An emergency fund should cover 3-6 months of expenses. Keep it in a separate savings account for unexpected situations.";
    }
    if (q.includes('debt') || q.includes('loan') || q.includes('credit card')) {
        return "Use the avalanche method: pay off highest interest debts first, or the snowball method: pay off smallest debts first for motivation.";
    }
    if (q.includes('credit score') || q.includes('credit')) {
        return "Pay your bills on time, keep credit utilization below 30%, and don't apply for too many cards at once.";
    }
    
    return "I can help with saving money, budgeting, investing, emergency funds, debt management, and credit scores. What would you like to know?";
}

  askQuestion(question: string) {
    this.userQuestion = question;
    this.sendMessage();
  }

  private scrollToBottom(): void {
    try {
      this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }
}