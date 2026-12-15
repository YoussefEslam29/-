import { Link } from '@/i18n/navigation';
import type { Product } from '../types';
import { ProductRowView } from './product-row-view';

export function ProductRow({ product }: { product: Product }) {
  return (
    <li className="border-b last:border-b-0">
      <Link href={`/p/${product.id}`} className="block">
        <ProductRowView product={product} />
      </Link>
    </li>
  );
}
