import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

const DURATION = 4000;

/** Messages éphémères (« Produit enregistré ») affichés par le composant <app-toasts> */
@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private nextId = 0;

  private readonly list = signal<Toast[]>([]);

  readonly toasts = this.list.asReadonly();

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message);
  }

  dismiss(id: number): void {
    this.list.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  private show(type: ToastType, message: string): void {
    const id = this.nextId++;
    this.list.update((toasts) => [...toasts, { id, type, message }]);
    setTimeout(() => this.dismiss(id), DURATION);
  }
}
