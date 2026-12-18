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
  protected readonly hasLoaded = this.tasksService.hasLoaded;
  protected readonly currentUser = inject(Auth).currentUser;
  protected readonly greetingText = getGreeting(new Date());
  protected readonly isSplashShown = this.lastNavigation?.extras.info === SPLASH_INFO;

  /** Starts loading the tasks for the summary. */
  constructor() {
    this.tasksService.loadTasks();
  }

  /**
   * Hides a count until the tasks are loaded.
   * @param taskCount - Count of the loaded tasks.
   * @returns The count, or a dash before loading.
   */
  protected showCount(taskCount: number): number | string {
    return this.hasLoaded() ? taskCount : '–';
  }
}
