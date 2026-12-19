// What the dashboard shows: stored data turned into rows and into the boxes of a form.
import { text, visibleProducts } from '@/features/catalog/rules';
import type { Catalog, Category, Locale, LocalizedText, Product } from '@/features/catalog/types';
import type { Deal } from '@/features/deals/types';
import type { Review } from '@/features/reviews/types';
import type { Settings } from '@/features/settings/rules';
import { phoneDisplay } from '@/lib/input';
import type { CategoryValues } from './components/category-form';
import type { OfferValues } from './components/offer-form';
import type { ProductValues } from './components/product-form';
import type { ReviewValues } from './components/review-form';
import type { SettingsValues } from './components/settings-form';
import type { ToggleGroup } from './components/toggle-list';

export const inOrder = (categories: Category[]) => [...categories].sort((a, b) => a.order - b.order);

export function toggleGroups({ categories, products }: Catalog, locale: Locale, isOn: (product: Product) => boolean): ToggleGroup[] {
  const visible = visibleProducts(products);
  return inOrder(categories)
    .map(({ id, name }) => ({
      id, name: text(name, locale),
      items: visible.filter(({ categoryId }) => categoryId === id)
        .map((product) => ({ id: product.id, name: text(product.name, locale), image: product.images[0], on: isOn(product) })),
    }))
    .filter(({ items }) => items.length > 0);
}

const pounds = (piastres: number | null | undefined) => (piastres ? String(piastres / 100) : '');
const ar = (value?: LocalizedText) => value?.ar ?? '';
const en = (value?: LocalizedText) => value?.en ?? '';

export function productValues(product?: Product): ProductValues {
  const variants = (product?.variants ?? []).map(({ id, label, pricePiastres }) => ({ id, label: ar(label), labelEn: en(label), price: pounds(pricePiastres) }));
  return {
    name: ar(product?.name), nameEn: en(product?.name), categoryId: product?.categoryId ?? '',
    description: ar(product?.description), descriptionEn: en(product?.description),
    images: product?.images ?? [], video: product?.video ?? '',
    variants: variants.length > 0 ? variants : [{ id: 'one', label: '', labelEn: '', price: '' }],
    noticeDays: product?.noticeDays ?? 0, hidden: product?.hidden ?? false,
  };
}

export function categoryValues(category?: Category): CategoryValues {
  return {
    name: ar(category?.name), nameEn: en(category?.name), description: ar(category?.description), descriptionEn: en(category?.description),
    image: category?.image ?? '', hidden: category?.hidden ?? false,
  };
}

export function offerValues(offer?: Deal): OfferValues {
  return {
    name: ar(offer?.name), nameEn: en(offer?.name), price: pounds(offer?.pricePiastres), oldPrice: pounds(offer?.oldPricePiastres),
    contents: ar(offer?.contents), contentsEn: en(offer?.contents), image: offer?.image ?? '', poster: offer?.poster ?? '',
    firstDay: offer?.firstDay ?? '', lastDay: offer?.lastDay ?? '', hidden: offer?.hidden ?? false,
  };
}

export function reviewValues(review?: Review): ReviewValues {
  return {
    name: review?.name ?? '', text: review?.text ?? '', image: review?.image ?? '',
    agreed: review?.agreed ?? false, published: review?.published ?? false,
  };
}

export function settingsValues({ whatsapp, group, cash, instapay, tagline, story, delivery }: Settings): SettingsValues {
  return {
    whatsapp: phoneDisplay(whatsapp), group, cash, instapay,
    tagline: ar(tagline), taglineEn: en(tagline), story: ar(story), storyEn: en(story), delivery: ar(delivery), deliveryEn: en(delivery),
  };
}
