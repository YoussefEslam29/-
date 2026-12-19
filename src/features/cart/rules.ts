import type { LocalizedText, Product } from '@/features/catalog/types';
import { addDays } from '@/lib/days';

export const MOST = 99;

/** One size of one dish, as it was when it was added. The names are kept so a dish that left the menu can still be named. */
export type CartLine = {
  productId: string;
  variantId: string;
  quantity: number;
  pricePiastres: number | null;
  name: LocalizedText;
  label: LocalizedText;
};

export type Payment = 'cash' | 'instapay';
/** What the client types. It is saved on their phone only. */
export type Client = { name: string; address: string; day: string; payment?: Payment; note: string };

/** A line next to what the menu says now. Only 'ok' and 'changed' can be ordered. */
export type CheckedLine = {
  line: CartLine;
  state: 'ok' | 'changed' | 'soldOut' | 'gone';
  name: LocalizedText;
  label: LocalizedText;
  pricePiastres: number | null;
  noticeDays: number;
  image?: string;
};

type Size = Pick<CartLine, 'productId' | 'variantId'>;
const same = (a: Size, b: Size) => a.productId === b.productId && a.variantId === b.variantId;

export function addLine(lines: CartLine[], added: CartLine): CartLine[] {
  const before = lines.find((line) => same(line, added));
  if (!before) return [...lines, added];
  const quantity = Math.min(before.quantity + added.quantity, MOST);
  return lines.map((line) => (line === before ? { ...added, quantity } : line));
}

export function setQuantity(lines: CartLine[], size: Size, quantity: number): CartLine[] {
  if (quantity < 1) return lines.filter((line) => !same(line, size));
  return lines.map((line) => (same(line, size) ? { ...line, quantity: Math.min(quantity, MOST) } : line));
}

export function countItems(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

const isText = (value: unknown): value is LocalizedText => typeof (value as LocalizedText | null)?.ar === 'string';

function isLine(value: unknown): value is CartLine {
  const line = value as CartLine | null;
  return typeof line?.productId === 'string' && typeof line.variantId === 'string'
    && Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= MOST
    && (line.pricePiastres === null || Number.isInteger(line.pricePiastres))
    && isText(line.name) && isText(line.label);
}

/** What is saved on a phone can be old or damaged. Lines that make no sense are dropped. */
export function parseCart(raw: string | null): CartLine[] {
  try {
    const saved: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(saved) ? saved.filter(isLine) : [];
  } catch {
    return [];
  }
}

export function parseClient(raw: string | null): Client {
  let saved: Partial<Record<keyof Client, unknown>> | null = null;
  try {
    saved = JSON.parse(raw ?? 'null');
  } catch {
    // Damaged, so it starts empty.
  }
  const read = (key: 'name' | 'address' | 'day' | 'note') => (typeof saved?.[key] === 'string' ? saved[key] : '');
  const payment = saved?.payment;

  return {
    name: read('name'),
    address: read('address'),
    day: /^\d{4}-\d{2}-\d{2}$/.test(read('day')) ? read('day') : '',
    note: read('note'),
    ...(payment === 'cash' || payment === 'instapay' ? { payment } : {}),
  };
}

export function checkCart(lines: CartLine[], products: Product[]): CheckedLine[] {
  return lines.map((line) => {
    const product = products.find((item) => item.id === line.productId);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    if (!product || !variant) {
      return { line, state: 'gone', name: line.name, label: line.label, pricePiastres: line.pricePiastres, noticeDays: 0 };
    }
    const { pricePiastres } = variant;
    const state = product.soldOut ? 'soldOut' : pricePiastres === line.pricePiastres ? 'ok' : 'changed';
    return { line, state, name: product.name, label: variant.label, pricePiastres, noticeDays: product.noticeDays, image: product.images[0] };
  });
}

export const canOrder = ({ state }: CheckedLine) => state === 'ok' || state === 'changed';

export function sumUp(rows: CheckedLine[]): { piastres: number; unpriced: number } {
  const ordered = rows.filter(canOrder);
  return {
    piastres: ordered.reduce((sum, row) => sum + (row.pricePiastres ?? 0) * row.line.quantity, 0),
    unpriced: ordered.filter((row) => row.pricePiastres === null).length,
  };
}

/** The first day the whole order can be ready. */
export function earliestDay(rows: CheckedLine[], today: string): string {
  return addDays(today, Math.max(0, ...rows.filter(canOrder).map((row) => row.noticeDays)));
}

export type Problems = { name?: 'required'; address?: 'required'; day?: 'required' | 'early' };

export function orderProblems(client: Client, { today, earliest }: { today: string; earliest: string }): Problems {
  const problems: Problems = {};
  if (!client.name.trim()) problems.name = 'required';
  if (!client.address.trim()) problems.address = 'required';
  if (client.day ? client.day < earliest : earliest > today) problems.day = client.day ? 'early' : 'required';
  return problems;
}
