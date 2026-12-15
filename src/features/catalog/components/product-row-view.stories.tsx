import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { sampleCatalog } from '../sample';
import { ProductRowView } from './product-row-view';

const base = sampleCatalog.products[0];
const priced = (pricePiastres: number | null, ar: string, en: string) => ({ id: en, label: { ar, en }, pricePiastres });

const meta: Meta<typeof ProductRowView> = { title: 'Catalog/ProductRow', component: ProductRowView };
export default meta;

type Story = StoryObj<typeof ProductRowView>;

export const NoPrice: Story = { args: { product: { ...base, variants: [priced(null, 'كيلو', '1 kg')] } } };
export const OnePrice: Story = { args: { product: { ...base, variants: [priced(12500, 'كيلو', '1 kg')] } } };
export const FromPrice: Story = { args: { product: { ...base, variants: [priced(12500, 'نص كيلو', '500 g'), priced(20000, 'كيلو', '1 kg')] } } };
export const SoldOut: Story = { args: { product: { ...base, soldOut: true } } };
export const NeedsNotice: Story = { args: { product: { ...base, noticeDays: 2 } } };
