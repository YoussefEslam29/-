import { AddButton } from '@/features/cart/components/add-button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { Product } from '../types';
import { ProductRowView } from './product-row-view';

export function ProductRow({ product, className }: { product: Product; className?: string }) {
  return (
    <li data-dish className={cn('flex items-center gap-2 border-b last:border-b-0', className)}>
      <Link href={`/p/${product.id}`} className="block min-w-0 flex-1">
        <ProductRowView product={product} />
      </Link>
      <AddButton product={product} />
    </li>
  );
}
