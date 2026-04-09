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
    this.profileService.askGemini(question).subscribe({
      next: (res) => {
        this.chatMessages.push({
          text: res.answer,
          isUser: false,
          time: this.getCurrentTime()
        });
        this.chatLoading = false;
        this.scrollToBottom();
      },
      error: (err) => {
        console.error('API Error:', err);
        this.chatMessages.push({
          text: "Sorry, I'm having trouble connecting. Please try again later.",
          isUser: false,
          time: this.getCurrentTime()
        });
        this.chatLoading = false;
        this.scrollToBottom();
      }
    });
  }

  getSimpleAnswer(question: string): string {
    const q = question.toLowerCase();
    if (q.includes('save money')) return "Track expenses, cut subscriptions, cook at home!";
    if (q.includes('budget')) return "Use 50/30/20 rule: 50% needs, 30% wants, 20% savings!";
    if (q.includes('invest')) return "Start with low-cost index funds for beginners!";
    return "I can help with saving, budgeting, and investing. What would you like to know?";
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