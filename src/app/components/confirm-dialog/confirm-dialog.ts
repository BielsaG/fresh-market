import { Component, effect, ElementRef, input, output, viewChild } from '@angular/core';
import { LucideTriangleAlert } from '@lucide/angular';

/**
 * Fenêtre de confirmation (balise native <dialog> : focus piégé, touche Échap, fond grisé).
 * Usage :
 *   <app-confirm-dialog
 *     [open]="!!toDelete()" title="Supprimer ?" message="…"
 *     (confirmed)="delete()" (cancelled)="toDelete.set(null)" />
 */
@Component({
  imports: [LucideTriangleAlert],
  selector: 'app-confirm-dialog',
  styleUrls: ['./confirm-dialog.css', '../../shared/styles/buttons.css'],
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  open = input(false);

  title = input.required<string>();

  message = input('');

  confirmLabel = input('Supprimer');

  /** Désactive les boutons pendant la requête */
  busy = input(false);

  confirmed = output<void>();

  cancelled = output<void>();

  constructor() {
    // Le parent pilote l'ouverture avec [open] : on synchronise la balise <dialog>
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.open() && !dialog.open) {
        dialog.showModal();
      } else if (!this.open() && dialog.open) {
        dialog.close();
      }
    });
  }

  /** Échap ferme nativement le dialog : on prévient le parent à la place */
  onCancel(event: Event): void {
    event.preventDefault();
    this.cancelled.emit();
  }
}
