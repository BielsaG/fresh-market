import { sortProducts } from './sort-products';
import { Product } from '../../models/product';

describe('sortProducts', () => {
  const products = [
    { id: 'a', price: 3 },
    { id: 'b', price: 1 },
    { id: 'c', price: 3 },
    { id: 'd', price: 2 },
  ] as Product[];
  const ids = (list: Product[]) => list.map((product) => product.id);

  it('should keep the original order by default', () => {
    expect(ids(sortProducts(products, ''))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('should sort by ascending price, keeping the order of equal prices', () => {
    expect(ids(sortProducts(products, 'price-asc'))).toEqual(['b', 'd', 'a', 'c']);
  });

  it('should sort by descending price', () => {
    expect(ids(sortProducts(products, 'price-desc'))).toEqual(['a', 'c', 'd', 'b']);
  });

  it('should not modify the given list', () => {
    sortProducts(products, 'price-asc');
    expect(ids(products)).toEqual(['a', 'b', 'c', 'd']);
  });
});
