'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { searchProducts } from '../rules';
import type { Product } from '../types';
import { ProductRow } from './product-row';

export function ProductSearch({ products }: { products: Product[] }) {
  const t = useTranslations('Menu');
  const [query, setQuery] = useState('');
  const found = searchProducts(products, query);

  return (
    <div>
      <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
        placeholder={t('search')} aria-label={t('search')} className="min-h-11" />
      {found.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">{t('empty')}</p>
      ) : (
        <ul>{found.map((product) => <ProductRow key={product.id} product={product} />)}</ul>
      )}
    </div>
  );
}
