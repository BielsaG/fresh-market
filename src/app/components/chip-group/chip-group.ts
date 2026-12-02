import { Component, input, model } from '@angular/core';

export interface ChipOption<T extends string = string> {
  value: T;
  label: string;
  /** Nombre de résultats affiché à droite du libellé */
  count?: number;
  /** Couleur de la pastille active : couleur de catégorie (green, purple…) ou état (low, out) */
  tone?: string;
}

/**
 * Groupe de pastilles à choix unique (filtres).
 * Usage : <app-chip-group label="Stock" [options]="options()" [(selected)]="stockFilter" />
 * model() permet la liaison bidirectionnelle [( )] directement avec un signal du parent.
 */
@Component({
  selector: 'app-chip-group',
  styleUrl: './chip-group.css',
  templateUrl: './chip-group.html',
})
export class ChipGroup<T extends string = string> {
  private static nextId = 0;

  /** Identifiant unique : relie le libellé au groupe (aria-labelledby) */
  readonly labelId = `chip-group-label-${ChipGroup.nextId++}`;

  label = input.required<string>();

  /** Générique : le type des valeurs (ex : 'all' | 'ok' | 'low' | 'out') est vérifié dans le parent */
  options = input.required<ChipOption<T>[]>();

  selected = model.required<T>();
}
