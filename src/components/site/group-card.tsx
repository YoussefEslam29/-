import { Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { buttonVariants } from '@/components/ui/button';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

/** Outlined on purpose: solid gold means "order", and an address must never be sent to the group by mistake. */
export function GroupCard() {
  const t = useTranslations('Group');
  if (!site.group) return null;

  return (
    <div className="mx-auto mt-4 max-w-2xl rounded-3xl border border-dashed border-primary p-5 text-center">
      <Users className="mx-auto size-7 text-primary" aria-hidden="true" />
      <p className="mt-1 font-heading text-xl font-bold text-foreground">{t('title')}</p>
      <p>{t('text')}</p>
      <a href={site.group} className={cn(buttonVariants({ variant: 'outline' }), 'my-3 min-h-11 border-primary px-6')}>{t('button')}</a>
      <p className="text-xs">{t('note')}</p>
    </div>
  );
}
