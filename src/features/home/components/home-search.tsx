'use client';

import { MessageCircle, Search, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useAnimate } from 'motion/react-mini';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useWhatsapp } from '@/components/site/site-context';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProductRow } from '@/features/catalog/components/product-row';
import { text } from '@/features/catalog/rules';
import { suggest, words } from '@/features/catalog/suggest';
import type { Catalog, Locale } from '@/features/catalog/types';
import { cn } from '@/lib/utils';
import { searchState } from './search-state';

type Props = { catalog: Catalog; day: string; ideas: string[] };

export function HomeSearch({ catalog, day, ideas }: Props) {
  const t = useTranslations('Search');
  const open = useSyncExternalStore(searchState.subscribe, searchState.isOpen, searchState.onServer);
  const [query, setQuery] = useState('');
  const [bar, animate] = useAnimate<HTMLFormElement>();
  const panel = useRef<HTMLDivElement>(null);
  const startedAt = useRef(0);

  // The same box moves from the page to the top of the screen. Keeping it is what keeps the phone's keyboard open.
  useLayoutEffect(() => {
    if (!open || !startedAt.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = startedAt.current - bar.current.getBoundingClientRect().top;
    startedAt.current = 0;
    animate(bar.current, { transform: [`translateY(${from}px)`, 'translateY(0px)'] }, { duration: 0.35, ease: [0.22, 1, 0.36, 1] });
  }, [animate, bar, open]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = ''; };
  }, [open]);

  // Called on a tap and on typing, but not on focus, so the Tab key can pass over the box.
  function show() {
    if (open) return;
    setQuery('');
    startedAt.current = bar.current.getBoundingClientRect().top;
    searchState.open();
  }

  function leave() {
    (document.activeElement as HTMLElement | null)?.blur();
    searchState.close();
  }

  return (
    <div className={cn('relative mx-auto -mt-8 mb-4 h-16 max-w-2xl', open ? 'z-30' : 'z-10')}>
      <div ref={panel} tabIndex={open ? -1 : undefined} role={open ? 'dialog' : undefined} aria-modal={open || undefined} aria-label={open ? t('label') : undefined}
        className={cn(open && 'fixed inset-0 overflow-y-auto overscroll-contain bg-background px-4 pb-10 outline-none')}
        onKeyDown={(event) => {
          if (!open || event.key !== 'Escape') return;
          leave();
          // Someone with a keyboard goes on from the box, not from the top of the page.
          bar.current.querySelector('input')?.focus({ preventScroll: true });
        }}
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null;
          if (open && next && !panel.current?.contains(next)) leave();
        }}>
        <form ref={bar} role="search" className={cn('rise relative mx-auto max-w-2xl', open && 'sticky top-0 z-10 flex items-center gap-2 bg-background py-3')}
          onSubmit={(event) => {
            event.preventDefault();
            (document.activeElement as HTMLElement | null)?.blur();
          }}>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-4 my-auto size-5 text-primary" aria-hidden="true" />
            <Input type="search" name="q" value={open ? query : ''} autoComplete="off" enterKeyHint="search"
              onClick={show} onChange={(event) => { show(); setQuery(event.target.value); }}
              placeholder={t('label')} aria-label={t('label')}
              className="h-14 rounded-full border-primary bg-card ps-12 pe-4 text-base shadow-lg md:text-base dark:bg-card [&::-webkit-search-cancel-button]:hidden" />
          </div>
          {open && (
            <button type="button" onClick={leave} aria-label={t('exit')}
              className="grid size-12 shrink-0 place-items-center rounded-full border bg-card">
              <X className="size-5" aria-hidden="true" />
            </button>
          )}
        </form>
        {open && <Results catalog={catalog} day={day} ideas={ideas} query={query}
          onIdea={(idea) => {
            setQuery(idea);
            panel.current?.focus(); // the tapped word disappears, and the focus must not go with it
          }} />}
      </div>
    </div>
  );
}

function Results({ catalog, day, ideas, query, onIdea }: Props & { query: string; onIdea: (idea: string) => void }) {
  const t = useTranslations('Search');
  const locale = useLocale() as Locale;
  const whatsapp = useWhatsapp();
  const typed = query.trim();

  if (words(typed).length === 0) {
    return (
      <div className="mx-auto max-w-2xl animate-in fade-in pt-2 motion-reduce:animate-none">
        <p className="mb-3 text-muted-foreground">{t('try')}</p>
        <ul className="flex flex-wrap gap-2">
          {ideas.map((idea) => (
            <li key={idea}>
              <button type="button" onClick={() => onIdea(idea)} className="min-h-11 rounded-full border bg-card px-4 text-sm font-medium">{idea}</button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const { kind, products } = suggest(catalog, typed, day);
  return (
    <div className="mx-auto max-w-2xl">
      <p aria-live="polite" className={cn('pt-2 font-bold', kind === 'found' && 'sr-only')}>
        {kind === 'found' ? t('found', { count: products.length }) : t(kind, { query: typed, name: text(products[0].name, locale) })}
      </p>
      <ul>
        {products.map((product) => (
          <ProductRow key={product.id} product={product}
            className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none" />
        ))}
      </ul>
      <a href={whatsapp(t('askMessage', { query: typed }))} className={cn(buttonVariants({ variant: 'outline' }), 'mt-4 min-h-11 w-full')}>
        <MessageCircle aria-hidden="true" />{t('ask')}
      </a>
    </div>
  );
}
