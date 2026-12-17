import { Component } from '@angular/core';
import { createGoBack } from '../shared/go-back';

@Component({
  host: { class: 'page-scroll' },
  selector: 'app-help',
  templateUrl: './help.html',
  styleUrl: './help.scss',
})
export class Help {
  protected readonly goBack = createGoBack();
}
