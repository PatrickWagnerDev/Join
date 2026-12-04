import { Component, inject } from '@angular/core';
import { Toasts } from '../../services/toasts';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.html',
  styleUrl: './toast.scss',
})
export class Toast {
  protected readonly toastsService = inject(Toasts);
}
