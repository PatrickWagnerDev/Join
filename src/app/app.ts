import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from './layout/toast/toast';
import { PageHistory } from './services/page-history';


@Component({
  imports: [RouterOutlet, Toast],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Join');
  private readonly pageHistory = inject(PageHistory);
}
