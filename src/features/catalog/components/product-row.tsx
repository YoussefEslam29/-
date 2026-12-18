import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { Product } from '../types';
import { ProductRowView } from './product-row-view';

export function ProductRow({ product, className }: { product: Product; className?: string }) {
  return (
    <li className={cn('border-b last:border-b-0', className)}>
      <Link href={`/p/${product.id}`} className="block">
        <ProductRowView product={product} />
      </Link>
    </li>
  );
}
