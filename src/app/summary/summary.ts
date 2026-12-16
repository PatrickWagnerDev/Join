import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../services/auth';
import { Tasks } from '../services/tasks';
import { getTodayIso } from '../shared/due-date';
import { SPLASH_INFO, getGreeting } from '../shared/greeting';
import { summarizeTasks } from '../shared/task-summary';

@Component({
  host: { class: 'page-scroll', '[class.greeting-splash]': 'isSplashShown' },
  imports: [DatePipe, RouterLink],
  selector: 'app-summary',
  templateUrl: './summary.html',
  styleUrl: './summary.scss',
})
export class Summary {
  private readonly tasksService = inject(Tasks);
  private readonly router = inject(Router);
  private readonly lastNavigation = this.router.currentNavigation() ?? this.router.lastSuccessfulNavigation();
  protected readonly taskSummary = computed(() => summarizeTasks(this.tasksService.allTasks(), getTodayIso()));
  protected readonly currentUser = inject(Auth).currentUser;
  protected readonly greetingText = getGreeting(new Date().getHours());
  protected readonly isSplashShown = this.lastNavigation?.extras.info === SPLASH_INFO;

  constructor() {
    this.tasksService.loadTasks();
  }
}
