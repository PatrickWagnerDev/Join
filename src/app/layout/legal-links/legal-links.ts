import { Component, input } from '@angular/core';

@Component({
  selector: 'app-legal-links',
  templateUrl: './legal-links.html',
  styleUrl: './legal-links.scss',
})
export class LegalLinks {
  readonly isLight = input(false);
}
