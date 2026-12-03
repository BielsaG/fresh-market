import { Component, computed, ElementRef, forwardRef, inject, input, model, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  /** Couleur de tag (catégories) : affiche une pastille devant le libellé */
  color?: string;
}

/** Numéro unique par menu : sert à relier le bouton, la liste et les options (accessibilité) */
let nextId = 0;

/**
 * Menu déroulant du site (remplace <select>, dont la liste ouverte ne se stylise pas).
 * Deux façons de l'utiliser :
 *  - dans un filtre :   <app-dropdown [options]="…" [(value)]="monSignal" />
 *  - dans un formulaire : <app-dropdown [options]="…" formControlName="…" />  (ControlValueAccessor)
 * Clavier : flèches haut/bas, Entrée ou Espace pour choisir, Échap pour fermer.
 */
@Component({
  imports: [LucideCheck, LucideChevronDown],
  selector: 'app-dropdown',
  styleUrl: './dropdown.css',
  templateUrl: './dropdown.html',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Dropdown), multi: true }],
  host: { '(document:click)': 'closeOnOutsideClick($event)' },
})
export class Dropdown<T extends string = string> implements ControlValueAccessor {
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  options = input.required<readonly DropdownOption<T>[]>();

  /** '' = rien de choisi (le placeholder s'affiche) */
  value = model<T>('' as T);

  /** Nom accessible quand aucun <label for> ne désigne le menu (ex. « Filtrer par catégorie ») */
  label = input<string>();

  /** Texte affiché devant la valeur : « Trier » → « Trier : Prix croissant » */
  prefix = input<string>();

  /** id du bouton : permet <label for="…"> dans les formulaires */
  inputId = input(`dropdown-${nextId++}`);

  disabled = signal(false);

  open = signal(false);

  /** Option survolée ou atteinte au clavier */
  activeIndex = signal(-1);

  selected = computed(() => this.options().find((option) => option.value === this.value()));

  listId = computed(() => `${this.inputId()}-list`);

  /** Pastille : couleur du texte du tag (--tag-<couleur>-text), gris si la couleur n'en a pas */
  dotColor(color: string): string {
    return `var(--tag-${color}-text, var(--color-text-muted))`;
  }

  optionId(index: number): string {
    return `${this.inputId()}-option-${index}`;
  }

  toggle(): void {
    if (this.open()) {
      this.close();
    } else {
      this.openList();
    }
  }

  select(option: DropdownOption<T>): void {
    this.value.set(option.value);
    this.onChange(option.value);
    this.close();
  }

  onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (this.open()) {
          this.move(event.key === 'ArrowDown' ? 1 : -1);
        } else {
          this.openList();
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault(); // sinon le navigateur déclenche aussi un clic
        if (this.open() && this.activeIndex() >= 0) {
          this.select(this.options()[this.activeIndex()]);
        } else {
          this.toggle();
        }
        break;
      case 'Escape':
      case 'Tab':
        this.close();
        break;
    }
  }

  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.host.contains(event.target as Node)) {
      this.close();
    }
  }

  private openList(): void {
    const index = this.options().findIndex((option) => option.value === this.value());
    this.activeIndex.set(Math.max(index, 0));
    this.open.set(true);
  }

  private close(): void {
    this.open.set(false);
  }

  /** Passe à l'option suivante / précédente (on boucle aux extrémités) */
  private move(step: number): void {
    const count = this.options().length;
    this.activeIndex.update((index) => (index + step + count) % count);
  }

  // ---------- ControlValueAccessor : appelé par les formulaires réactifs ----------
  private onChange: (value: T) => void = () => {};

  onTouched: () => void = () => {};

  writeValue(value: T | null): void {
    this.value.set(value ?? ('' as T));
  }

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}
