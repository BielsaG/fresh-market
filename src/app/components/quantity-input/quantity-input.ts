import { booleanAttribute, Component, input, model, output } from '@angular/core';
import { LucideMinus, LucidePlus, LucideTrash2 } from '@lucide/angular';

/**
 * Sélecteur de quantité [ − ] 1 [ + ], borné entre 1 et max.
 * Utilisé par le panier, la fiche produit et la carte produit.
 *
 * Usage :
 *   <app-quantity-input [(value)]="quantity" [max]="stock" label="Quantité" />
 *   <app-quantity-input compact removable [value]="n" [max]="stock" (valueChange)="…" (removed)="…" />
 */
@Component({
  imports: [LucideMinus, LucidePlus, LucideTrash2],
  selector: 'app-quantity-input',
  styleUrl: './quantity-input.css',
  templateUrl: './quantity-input.html',
  host: {
    class: 'quantity',
    role: 'group',
    '[class.quantity-compact]': 'compact()',
    '[attr.aria-label]': 'label()',
  },
})
export class QuantityInput {
  /** model : lisible avec [value] et modifiable avec [(value)] ou (valueChange) */
  value = model.required<number>();

  max = input.required<number>();

  /** Nom accessible du groupe, ex. « Quantité de Pomme Golden » */
  label = input('Quantité');

  disabled = input(false, { transform: booleanAttribute });

  /** Version courte, sans champ de saisie (carte produit) */
  compact = input(false, { transform: booleanAttribute });

  /** À 1, le « − » devient une corbeille qui émet (removed) */
  removable = input(false, { transform: booleanAttribute });

  removed = output<void>();

  decrease(): void {
    if (this.removable() && this.value() <= 1) {
      this.removed.emit();
    } else {
      this.setValue(this.value() - 1);
    }
  }

  increase(): void {
    this.setValue(this.value() + 1);
  }

  /** Saisie au clavier, prise en compte à la sortie du champ (événement change) */
  onTyped(field: HTMLInputElement): void {
    this.setValue(field.valueAsNumber);
    // Si la valeur a été corrigée (ex. 999 → stock), le champ doit l'afficher
    field.value = String(this.value());
  }

  /** Garde un entier entre 1 et max (texte vide ou invalide → 1) */
  private setValue(value: number): void {
    const quantity = Number.isFinite(value) ? Math.trunc(value) : 1;
    this.value.set(Math.min(Math.max(quantity, 1), Math.max(this.max(), 1)));
  }
}
