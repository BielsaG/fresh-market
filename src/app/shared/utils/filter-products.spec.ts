import { filterProducts, ProductFilters } from './filter-products';
import { Product } from '../../models/product';

const product = (id: string, name: string, price: number, stock: number, categoryId = '1') =>
  ({ id, name, price, stock, categoryId }) as Product;

describe('filterProducts', () => {
  const products = [
    product('1', 'Pomme', 2, 50),
    product('2', 'Ananas', 4, 0),
    product('3', 'Carotte', 1, 20, '2'),
    product('4', 'Safran', 15, 3, '3'),
  ];
  const none: ProductFilters = { search: '', categoryIds: [], availability: null, price: { min: null, max: null } };
  const ids = (filters: Partial<ProductFilters>) => filterProducts(products, { ...none, ...filters }).map((p) => p.id);

  it('should keep everything without filters', () => {
    expect(ids({})).toEqual(['1', '2', '3', '4']);
  });

  it('should search in the name, ignoring case and spaces', () => {
    expect(ids({ search: '  POM ' })).toEqual(['1']);
  });

  it('should keep the selected categories', () => {
    expect(ids({ categoryIds: ['2', '3'] })).toEqual(['3', '4']);
  });

  it('should filter by availability', () => {
    expect(ids({ availability: true })).toEqual(['1', '3', '4']);
    expect(ids({ availability: false })).toEqual(['2']);
  });

  it('should filter by price, bounds included', () => {
    expect(ids({ price: { min: 2, max: 4 } })).toEqual(['1', '2']);
    expect(ids({ price: { min: 10, max: null } })).toEqual(['4']);
  });

  it('should combine every criterion', () => {
    expect(ids({ categoryIds: ['1'], availability: true, price: { min: null, max: 3 } })).toEqual(['1']);
  });
});
