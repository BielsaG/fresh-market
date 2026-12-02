import { slugify } from './slugify';

describe('slugify', () => {
  it.each([
    ['Fruits', 'fruits'],
    ['Légumes', 'legumes'],
    ['Épices', 'epices'],
    ['  Fruits secs & noix  ', 'fruits-secs-noix'],
    ["Herbes d'été", 'herbes-d-ete'],
  ])('should turn "%s" into "%s"', (text, slug) => {
    expect(slugify(text)).toBe(slug);
  });
});
