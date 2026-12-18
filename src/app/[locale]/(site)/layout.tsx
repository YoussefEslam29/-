import { Suspense, type ReactNode } from 'react';
import { BottomBar } from '@/components/site/bottom-bar';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="pb-24 md:pb-6">
      <Header />
      {/* Pages sit in the middle column. The home page spans all three, for its banner and wider grids. */}
      <main className="grid grid-cols-[minmax(1rem,1fr)_minmax(0,46rem)_minmax(1rem,1fr)] *:col-start-2">{children}</main>
      <Footer />
      <Suspense>
        <BottomBar />
      </Suspense>
    </div>
  );
}
