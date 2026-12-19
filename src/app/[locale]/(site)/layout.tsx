import { Suspense, type ReactNode } from 'react';
import { BottomBar } from '@/components/site/bottom-bar';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { WhatsappProvider } from '@/components/site/whatsapp-context';
import { getSettings } from '@/features/settings/queries';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();

  return (
    <WhatsappProvider number={settings.whatsapp}>
      <div className="pb-24 md:pb-6">
        <Header whatsapp={settings.whatsapp} />
        {/* Pages sit in the middle column. The home page spans all three, for its banner and wider grids. */}
        <main className="grid grid-cols-[minmax(1rem,1fr)_minmax(0,46rem)_minmax(1rem,1fr)] *:col-start-2">{children}</main>
        <Footer settings={settings} />
        <Suspense>
          <BottomBar />
        </Suspense>
      </div>
    </WhatsappProvider>
  );
}
