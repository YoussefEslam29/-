import { Suspense, type ReactNode } from 'react';
import { BottomBar } from '@/components/site/bottom-bar';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { SiteProvider } from '@/components/site/site-context';
import { AddedNotice } from '@/features/cart/components/added-notice';
import { AwayBanner } from '@/features/cart/components/away-banner';
import { VisitCount } from '@/features/counts/components/visit-count';
import { getToday } from '@/features/catalog/today';
import { getSettings } from '@/features/settings/queries';
import { isAway } from '@/features/settings/rules';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  // The date is only read when a holiday is set. Reading it makes every page refresh itself each few minutes.
  const awayUntil = settings.awayUntil && isAway(settings, await getToday()) ? settings.awayUntil : undefined;

  return (
    <SiteProvider whatsapp={settings.whatsapp} awayUntil={awayUntil}>
      <div className="pb-24 md:pb-6">
        <Header whatsapp={settings.whatsapp} />
        {/* Pages sit in the middle column. The home page spans all three, for its banner and wider grids. */}
        <main className="grid grid-cols-[minmax(1rem,1fr)_minmax(0,46rem)_minmax(1rem,1fr)] *:col-start-2">
          {awayUntil && <AwayBanner until={awayUntil} />}
          {children}
        </main>
        <Footer settings={settings} />
        <Suspense>
          <BottomBar />
        </Suspense>
        <AddedNotice />
        <VisitCount />
      </div>
    </SiteProvider>
  );
}
