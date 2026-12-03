import { Component, inject } from '@angular/core';
import { LucideCircleCheck, LucideCircleExclamationPoint, LucideX } from '@lucide/angular';
import { ToastService } from '../../services/toast';

@Component({
  imports: [LucideCircleCheck, LucideCircleExclamationPoint, LucideX],
  selector: 'app-toasts',
  styleUrl: './toasts.css',
  templateUrl: './toasts.html',
})
export class Toasts {
  private toastService = inject(ToastService);

  toasts = this.toastService.toasts;

  dismiss(id: number): void {
    this.toastService.dismiss(id);
  }
}
