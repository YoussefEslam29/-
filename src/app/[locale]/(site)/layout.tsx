import { Suspense, type ReactNode } from 'react';
import { BottomBar } from '@/components/site/bottom-bar';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="pb-24 md:pb-6">
      <Header />
      <main className="mx-auto max-w-3xl px-4">{children}</main>
      <Footer />
      <Suspense>
        <BottomBar />
      </Suspense>
    </div>
  );
}
