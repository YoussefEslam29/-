import type { Catalog, Category, Product, Variant } from './types';

const category = (id: string, order: number, ar: string, en: string): Category => ({
  id, order, name: { ar, en }, hidden: false,
});

const size = (id: string, ar: string, en: string): Variant => ({
  id, label: { ar, en }, pricePiastres: null,
});

const product = (
  id: string, categoryId: string, ar: string, en: string,
  variants: Variant[] = [size('one', 'كيس', 'Bag')],
): Product => ({
  id, categoryId, name: { ar, en }, images: [], variants,
  noticeDays: 0, soldOut: false, hidden: false,
});

const boxes = [
  size('small', 'علبة صغيرة', 'Small box'),
  size('medium', 'علبة وسط', 'Medium box'),
  size('large', 'علبة كبيرة', 'Large box'),
];

export const sampleCatalog: Catalog = {
  categories: [
    category('home', 1, 'أكل بيتي', 'Home meals'),
    category('ready', 2, 'جاهز على التسوية', 'Ready to cook'),
    category('healthy', 3, 'أكل صحي', 'Healthy food'),
    category('chocolate', 4, 'شوكولاتة وهدايا', 'Chocolate and gifts'),
    category('sweets', 5, 'حلويات', 'Sweets'),
  ],
  products: [
    product('peas', 'ready', 'بسلة', 'Green peas'),
    product('peas-carrots', 'ready', 'بسلة وجزر', 'Peas and carrots'),
    product('zucchini', 'ready', 'كوسة متقورة للمحشي', 'Cored zucchini'),
    product('peppers', 'ready', 'فلفل متقور للمحشي', 'Cored peppers'),
    product('potatoes', 'ready', 'بطاطس متقورة للمحشي', 'Cored potatoes'),
    product('names-chocolate', 'chocolate', 'شوكولاتة بالأسامي', 'Chocolate with names', boxes),
    product('flower-bouquet', 'chocolate', 'بوكيه ورد شوكولاتة', 'Chocolate flower bouquet',
      [size('one', 'بوكيه', 'Bouquet')]),
  ],
};
