/**
 * Couleurs de tag proposées à l'admin (charte : fond pastel + texte foncé, contraste AA ≥ 4,5:1).
 * Le rouge n'en fait pas partie : il est réservé aux ruptures de stock et aux erreurs.
 * Les teintes sont définies dans app.css (--tag-<couleur>-bg / -text).
 */
export const CATEGORY_COLORS = [
  { value: 'green', label: 'Vert' },
  { value: 'orange', label: 'Orange' },
  { value: 'amber', label: 'Safran' },
  { value: 'pink', label: 'Rose' },
  { value: 'purple', label: 'Violet' },
  { value: 'blue', label: 'Bleu' },
  { value: 'teal', label: 'Turquoise' },
  { value: 'neutral', label: 'Gris' },
] as const;

/** 'green' | 'orange' | … : déduit du tableau, donc impossible de les désynchroniser */
export type CategoryColor = (typeof CATEGORY_COLORS)[number]['value'];

/** Au-delà, le badge devient trop large (le badge ne passe jamais à la ligne : voir badges.css) */
export const CATEGORY_NAME_MAX_LENGTH = 20;

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Couleur du badge : classe CSS badge-<color> */
  color: CategoryColor;
}

/** Données d'une catégorie saisies dans le formulaire (le slug est calculé à partir du nom) */
export type CategoryData = Pick<Category, 'name' | 'description' | 'color'>;
