import { Component, inject } from '@angular/core';
import { LucideCircleExclamationPoint , LucideCircleCheck, LucideX } from '@lucide/angular';
import { ToastService } from '../../services/toast';

@Component({
  imports: [ LucideCircleExclamationPoint, LucideCircleCheck, LucideX],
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
