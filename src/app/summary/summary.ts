import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../services/auth';
import { Tasks } from '../services/tasks';
import { getTodayIso } from '../shared/due-date';
import { getGreeting } from '../shared/greeting';
import { summarizeTasks } from '../shared/task-summary';

@Component({
  host: { class: 'page-scroll' },
  imports: [DatePipe, RouterLink],
  selector: 'app-summary',
  templateUrl: './summary.html',
  styleUrl: './summary.scss',
})
export class Summary {
  private readonly tasksService = inject(Tasks);
  protected readonly taskSummary = computed(() => summarizeTasks(this.tasksService.allTasks(), getTodayIso()));
  protected readonly currentUser = inject(Auth).currentUser;
  protected readonly greetingText = getGreeting(new Date().getHours());

  constructor() {
    this.tasksService.loadTasks();
  }
}
