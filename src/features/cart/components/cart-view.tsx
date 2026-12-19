'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Photo } from '@/components/site/photo';
import { Button, buttonVariants } from '@/components/ui/button';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { PriceLabel } from '@/features/catalog/components/price-label';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';
import { Link } from '@/i18n/navigation';
import { formatPrice } from '@/lib/money';
import { cn } from '@/lib/utils';
import { canOrder, checkCart, sumUp, type CartLine, type CheckedLine } from '../rules';
import { cartStore, useCart } from '../store';
import { useCheck } from '../use-check';
import { EraseMine } from './erase-mine';
import { OrderForm } from './order-form';
import { Stepper } from './stepper';

export function CartView() {
  const lines = useCart();
  if (!lines) return <ListSkeleton />;

  return (
    <>
      {lines.length > 0 ? <FullCart lines={lines} /> : <EmptyCart />}
      {/* Outside both, so it can still say "erased" once the cart is gone. */}
      <EraseMine />
    </>
  );
}

function EmptyCart() {
  const t = useTranslations('Cart');

  return (
    <div className="space-y-4 py-10 text-center">
      <p className="text-lg">{t('empty')}</p>
      <Link href="/menu" className={cn(buttonVariants(), 'min-h-12 px-8 text-base')}>{t('toMenu')}</Link>
    </div>
  );
}

function FullCart({ lines }: { lines: CartLine[] }) {
  const t = useTranslations('Cart');
  const { check, failed, retry } = useCheck(lines.map((line) => line.productId));
  const rows = check
    ? checkCart(lines, check.products)
    // Until the answer comes, the dishes show as they were when they were added.
    : lines.map((line): CheckedLine => ({ line, state: 'ok', name: line.name, label: line.label, pricePiastres: line.pricePiastres, noticeDays: 0 }));

  return (
    <>
      <ul>{rows.map((row) => <Row key={`${row.line.productId}/${row.line.variantId}`} row={row} />)}</ul>
      <Total rows={rows} />
      {failed && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive p-4">
          <p>{t('checkFailed')}</p>
          <Button variant="outline" className="min-h-11" onClick={retry}>{t('retry')}</Button>
        </div>
      )}
      <OrderForm rows={rows} check={check} />
    </>
  );
}

function Row({ row }: { row: CheckedLine }) {
  const t = useTranslations('Cart');
  const words = useTranslations('Product');
  const locale = useLocale() as Locale;
  const { line, state, pricePiastres } = row;
  const name = text(row.name, locale);
  const before = line.pricePiastres === null ? words('priceOnWhatsapp') : formatPrice(line.pricePiastres, locale);

  return (
    <li className="flex gap-3 border-b py-3">
      <div className={cn('relative size-22 shrink-0 overflow-hidden rounded-lg', !canOrder(row) && 'opacity-45')}>
        <Photo src={row.image} alt="" sizes="88px" />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-base font-bold">
          {state === 'gone' ? name : <Link href={`/p/${line.productId}`} className="underline-offset-4 hover:underline">{name}</Link>}
          <span className="font-normal text-muted-foreground"> · {text(row.label, locale)}</span>
        </p>
        {canOrder(row) ? (
          <>
            <p className="text-sm">
              <PriceLabel summary={pricePiastres === null ? { kind: 'ask' } : { kind: 'exact', piastres: pricePiastres * line.quantity }} />
            </p>
            {state === 'changed' && <p className="text-sm font-bold text-offer">{t('changed', { price: before })}</p>}
            <Stepper name={name} value={line.quantity} min={0} onChange={(quantity) => cartStore.setQuantity(line, quantity)} />
          </>
        ) : (
          <>
            <p className="text-sm font-bold text-offer">{t(state === 'gone' ? 'gone' : 'soldOut')}</p>
            <Button variant="outline" className="min-h-11" onClick={() => cartStore.setQuantity(line, 0)} aria-label={t('remove', { name })}>{t('removeShort')}</Button>
          </>
        )}
      </div>
    </li>
  );
}

function Total({ rows }: { rows: CheckedLine[] }) {
  const t = useTranslations('Cart');
  const locale = useLocale() as Locale;
  const { piastres, unpriced } = sumUp(rows);

  return (
    <div>
      <p className="flex justify-between gap-4 text-lg font-bold">
        <span>{t('total')}</span>
        <span className="text-primary">{piastres === 0 && unpriced > 0 ? t('totalLater') : formatPrice(piastres, locale)}</span>
      </p>
      <p className="text-sm text-muted-foreground">
        {unpriced > 0 && piastres > 0 ? `${t('unpriced', { count: unpriced })} ` : ''}{t('delivery')}
      </p>
    </div>
  );
}
