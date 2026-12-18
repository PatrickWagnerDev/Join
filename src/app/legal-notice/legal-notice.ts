import { Component } from '@angular/core';
import { createGoBack } from '../shared/go-back';

@Component({
  host: { class: 'page-scroll' },
  selector: 'app-legal-notice',
  templateUrl: './legal-notice.html',
  styleUrl: './legal-notice.scss',
})
export class LegalNotice {
  protected readonly goBack = createGoBack();
}
