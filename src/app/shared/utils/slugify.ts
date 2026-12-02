/**
 * « Fruits secs & noix » → « fruits-secs-noix »
 * Sert à générer le slug d'une catégorie (identifiant lisible, détection des doublons).
 */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // retire les accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-') // tout ce qui n'est pas lettre/chiffre → tiret
    .replace(/^-+|-+$/g, ''); // pas de tiret au début ni à la fin
}
