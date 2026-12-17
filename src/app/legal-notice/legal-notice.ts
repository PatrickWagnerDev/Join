import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  host: { class: 'page-scroll' },
  selector: 'app-legal-notice',
  templateUrl: './legal-notice.html',
  styleUrl: './legal-notice.scss',
})
export class LegalNotice {
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  /** Returns to the last visited page, or to the start page when the page was opened directly. */
  protected goBack(): void {
    if (this.router.lastSuccessfulNavigation()?.previousNavigation) {
      this.location.back();
      return;
    }
    this.router.navigateByUrl('/');
  }
}
