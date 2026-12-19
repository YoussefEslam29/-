import { ChevronLeft } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { SignIn } from '@/features/admin/components/sign-in';
import { SignOutButton } from '@/features/admin/components/staff-bar';
import { NumbersBox } from '@/features/counts/components/numbers-box';
import { summary } from '@/features/counts/rules';
import { loadCounts } from '@/features/counts/source';
import { text } from '@/features/catalog/rules';
import { loadCatalog } from '@/features/catalog/source';
import { cairoDay } from '@/features/catalog/daily';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import type { Locale } from '@/features/catalog/types';
import { loadSettings } from '@/features/settings/queries';
import { isAway } from '@/features/settings/rules';
import { Link } from '@/i18n/navigation';
import { missingForStaff } from '@/lib/auth';
import { dayLabel } from '@/lib/days';
import { getStaff } from '@/lib/session';

export default function AdminPage() {
  return <Suspense fallback={<ListSkeleton />}><AdminHome /></Suspense>;
}

async function AdminHome() {
  const staff = await getStaff();
  const t = await getTranslations('Admin');
  const missing = missingForStaff();
  if (missing.length > 0) {
    return (
      <div className="space-y-3 py-6">
        <h1 className="font-heading text-2xl font-bold">{t('setup.title')}</h1>
        <p>{t('setup.text')}</p>
        <ul className="list-disc ps-6 font-mono" dir="ltr">{missing.map((name) => <li key={name}>{name}</li>)}</ul>
        {missing.includes('CATALOG_SOURCE') && <p>{t('setup.sample')}</p>}
      </div>
    );
  }
  if (!staff) return <SignIn />;

  const locale = (await getLocale()) as Locale;
  const settings = await loadSettings();
  const away = isAway(settings, cairoDay(new Date())) && settings.awayUntil;
  const tiles = [
    { href: '/admin/sold-out', title: t('switches.soldOut'), text: t('switches.soldOutText') },
    { href: '/admin/today', title: t('switches.today'), text: t('switches.todayText') },
    { href: '/admin/away', title: t('switches.away'), text: away ? t('switches.awayOn', { date: dayLabel(away, locale) }) : t('switches.awayText'), on: Boolean(away) },
  ];

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-3xl font-bold">{t('hello', { name: staff.name })}</h1>
      <ul className="space-y-3">
        {tiles.map(({ href, title, text, on }) => (
          <li key={href}>
            <Link href={href} className={`flex min-h-28 items-center justify-between gap-3 rounded-3xl border bg-card p-5 transition-transform active:scale-[0.98] motion-reduce:transition-none ${on ? 'border-offer' : 'border-primary'}`}>
              <span>
                <span className="block font-heading text-3xl font-bold">{title}</span>
                <span className={on ? 'font-medium text-offer' : 'text-muted-foreground'}>{text}</span>
              </span>
              <ChevronLeft className="size-7 shrink-0 text-primary ltr:rotate-180" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {staff.role === 'manager' && <Suspense fallback={<ListSkeleton />}><Numbers locale={locale} /></Suspense>}
      <div className="flex items-center justify-center gap-4">
        <Link href="/admin/more" className="flex min-h-11 items-center px-3 text-sm underline underline-offset-4">{t('switches.more')}</Link>
        <SignOutButton />
      </div>
    </div>
  );
}

/** Only for the manager. Her own screen stays three buttons. */
async function Numbers({ locale }: { locale: Locale }) {
  const today = cairoDay(new Date());
  const [counts, { products }] = await Promise.all([loadCounts(today), loadCatalog()]);
  const { dishes, ...totals } = summary(counts, today);
  const nameOf = (id: string) => products.find((product) => product.id === id)?.name ?? { ar: id };
  return <NumbersBox {...totals} dishes={dishes.map(({ id, count }) => ({ id, count, name: text(nameOf(id), locale) }))} />;
}
