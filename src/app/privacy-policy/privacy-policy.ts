import { Component } from '@angular/core';
import { createGoBack } from '../shared/go-back';

@Component({
  host: { class: 'page-scroll' },
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.html',
  styleUrl: './privacy-policy.scss',
})
export class PrivacyPolicy {
  protected readonly goBack = createGoBack();
}
