import { Photo } from '@/components/site/photo';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export type Line = { id: string; href: string; name: string; detail?: string; image?: string; state: string; good: boolean };

/** The offers and the reviews: each row opens its form, with how it stands at the end. */
export function LineList({ lines, none }: { lines: Line[]; none: string }) {
  if (lines.length === 0) return <p className="py-8 text-center text-muted-foreground">{none}</p>;

  return (
    <ul>
      {lines.map(({ id, href, name, detail, image, state, good }) => (
        <li key={id} className="border-b last:border-b-0">
          <Link href={href} className="flex items-center gap-3 py-2">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-lg"><Photo src={image} alt="" sizes="56px" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{name}</span>
              {detail && <span className="block truncate text-sm text-muted-foreground">{detail}</span>}
            </span>
            <span className={cn('shrink-0 rounded-full border px-3 py-1 text-xs font-bold', good ? 'border-primary text-primary' : 'text-muted-foreground')}>{state}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
