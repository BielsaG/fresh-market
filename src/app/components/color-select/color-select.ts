import { Component, computed, ElementRef, forwardRef, inject, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { CATEGORY_COLORS, CategoryColor } from '../../models/category';

/**
 * Liste déroulante des couleurs de tag, avec une pastille de couleur par option.
 * Une <option> native ne peut pas contenir de pastille : même principe que SortDropdown
 * (<details> + radios masqués).
 *
 * ControlValueAccessor : le composant s'utilise comme un champ natif dans un formulaire réactif,
 * <app-color-select formControlName="color" />. Angular appelle writeValue() pour l'afficher,
 * et on lui renvoie chaque choix avec onChange().
 */
@Component({
  imports: [LucideCheck, LucideChevronDown],
  selector: 'app-color-select',
  styleUrl: './color-select.css',
  templateUrl: './color-select.html',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ColorSelect), multi: true }],
  host: {
    '(document:click)': 'closeOnOutsideClick($event)',
    '(keydown.escape)': 'close()',
  },
})
export class ColorSelect implements ControlValueAccessor {
  private static nextId = 0;

  private host = inject(ElementRef<HTMLElement>);

  private menu = viewChild.required<ElementRef<HTMLDetailsElement>>('menu');

  /**
   * id du libellé affiché par le parent. <label for> ne fonctionne pas sur un <summary>,
   * on relie donc le libellé avec aria-labelledby.
   */
  labelledBy = input<string>();

  /** Nom commun aux radios : un nom par instance, pour pouvoir en afficher plusieurs */
  readonly name = `color-select-${ColorSelect.nextId++}`;

  readonly colors = CATEGORY_COLORS;

  value = signal<CategoryColor>('neutral');

  disabled = signal(false);

  label = computed(() => this.colors.find((color) => color.value === this.value())?.label ?? '');

  private onChange: (value: CategoryColor) => void = () => {};

  private onTouched: () => void = () => {};

  select(color: CategoryColor): void {
    this.value.set(color);
    this.onChange(color);
    this.onTouched();
    this.close();
  }

  close(): void {
    this.menu().nativeElement.open = false;
  }

  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  // ---------- ControlValueAccessor ----------
  writeValue(value: CategoryColor | null): void {
    this.value.set(value ?? 'neutral');
  }

  registerOnChange(fn: (value: CategoryColor) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}
