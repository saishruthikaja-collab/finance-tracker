import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-ai-insights',
  templateUrl: './ai-insights.component.html',
  styleUrls: ['./ai-insights.component.css']
})
export class AiInsightsComponent implements OnInit {
  predictions: any = {};
  loading = true;

  constructor(private api: ProfileService) {}

  ngOnInit() {
    this.loadPredictions();
  }

  loadPredictions() {
    this.api.getAIPredictions().subscribe({
      next: (res) => {
        this.predictions = res;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }
}