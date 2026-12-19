import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** The title of an admin page, a way back, and for a list the button that adds to it. */
export function PageTop({ title, text, back, add }: { title: string; text?: ReactNode; back?: { href: string; label: string }; add?: { href: string; label: string } }) {
  return (
    <div className="mb-4 space-y-1">
      {back && <Link href={back.href} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">{back.label}</Link>}
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-heading text-3xl font-bold">{title}</h1>
        {add && <Link href={add.href} className={cn(buttonVariants(), 'min-h-11 px-4')}><Plus aria-hidden="true" />{add.label}</Link>}
      </div>
      {text && <p className="text-muted-foreground">{text}</p>}
    </div>
  );
}
