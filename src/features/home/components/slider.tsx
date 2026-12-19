'use client';

import { Pause, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { domAnimation, LazyMotion, MotionConfig, useInView, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { PhotoImage } from '@/components/site/photo-image';
import { useDirection } from '@/components/ui/direction';
import { Link } from '@/i18n/navigation';
import { offset, repeated } from '@/features/home/row';
import { cn } from '@/lib/utils';

export type Slide = { id: string; href: string; image: string; name: string; price: string; oldPrice?: string; tag?: 'deal' | 'popular' };

const REST_MS = 4000;
const AFTER_TOUCH_MS = 8000;
const SWIPE_PX = 40;
// A click that comes this soon after a swipe is the swipe's own click, not a new press.
const AFTER_SWIPE_MS = 300;

export function Slider({ title, slides }: { title: string; slides: Slide[] }) {
  const t = useTranslations('Deals');
  // Next comes from the left in Arabic, so the photos move right. English is the mirror image.
  const side = useDirection() === 'rtl' ? -1 : 1;
  const row = repeated(slides);
  const count = row.length;
  const [{ active, before }, setMove] = useState({ active: 0, before: 0 });
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [touched, setTouched] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ from: number | null; at: number }>({ from: null, at: -Infinity });
  const inView = useInView(stage, { amount: 0.5 });
  const still = useReducedMotion();

  const show = (index: number) => setMove((move) => ({ active: ((index % count) + count) % count, before: move.active }));
  const running = playing && inView && !held && !still && count > 1;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setTouched(false);
      setMove((move) => ({ active: (move.active + 1) % count, before: move.active }));
    }, touched ? AFTER_TOUCH_MS : REST_MS);
    return () => clearTimeout(timer);
  }, [running, touched, active, count]);

  function drop(event: PointerEvent) {
    if (event.pointerType !== 'mouse') setHeld(false);
    const from = swipe.current.from;
    swipe.current.from = null;
    if (from === null) return; // the press started outside the slider
    setTouched(true);
    const moved = event.clientX - from;
    if (Math.abs(moved) < SWIPE_PX) return;
    swipe.current.at = event.timeStamp;
    show(active - side * Math.sign(moved));
  }

  const step = offset(active, before, count);

  return (
    <section aria-label={title} className="space-y-3 overflow-x-clip">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
        <h2 className="font-heading text-2xl font-bold">{title}</h2>
        {count > 1 && (
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t('pause') : t('play')}
            className="grid size-11 place-items-center rounded-full border bg-card motion-reduce:hidden">
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
        )}
      </div>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user" transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <div ref={stage} className="relative isolate touch-pan-y py-4 select-none"
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHeld(true); }}
            onPointerLeave={() => setHeld(false)}
            onPointerDown={(event) => { swipe.current = { from: event.clientX, at: -Infinity }; setHeld(true); }}
            onPointerUp={drop}
            onPointerCancel={() => { swipe.current.from = null; setHeld(false); }}>
            <m.div key={active} aria-hidden="true" initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}
              className="absolute inset-0 bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
            <ul className="grid justify-items-center">
              {row.map((slide, index) => {
                const place = offset(index, active, count);
                const far = Math.abs(place);
                // A slide that goes round the back jumps instead of flying across the others.
                const jumps = place !== offset(index, before, count) - step;
                // Past the first copy of the list: the same slides again, hidden from a screen reader and the Tab key.
                const copy = index >= slides.length;

                return (
                  <m.li key={`${slide.id}-${index}`} aria-hidden={copy || undefined} initial={false}
                    animate={{ x: `${side * place * 88}%`, scale: far === 0 ? 1 : far === 1 ? 0.84 : 0.72, opacity: far === 0 ? 1 : far === 1 ? 0.5 : far === 2 ? 0.25 : 0 }}
                    transition={jumps ? { duration: 0 } : undefined}
                    style={{ zIndex: 10 - far }}
                    className={cn('relative col-start-1 row-start-1 aspect-[3/4] w-[62vw] max-w-72', far > 2 && 'pointer-events-none')}>
                    <Link href={slide.href} draggable={false} tabIndex={copy ? -1 : undefined} aria-current={far === 0 || undefined}
                      onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) { setTouched(true); show(index); } }}
                      onClick={(event) => {
                        // The browser sends a click after a mouse swipe, and it must not open the slide.
                        const afterSwipe = event.timeStamp - swipe.current.at < AFTER_SWIPE_MS;
                        if (afterSwipe || (far > 0 && event.detail > 0)) event.preventDefault();
                        if (!afterSwipe && far > 0) show(index);
                      }}
                      className="absolute inset-0 block overflow-hidden rounded-3xl bg-[#4a2c1d] text-[#fbf6ec] shadow-xl">
                      <PhotoImage src={slide.image} alt="" fill sizes="(max-width: 464px) 62vw, 288px" draggable={false}
                        loading={index < 2 ? 'eager' : 'lazy'} className="object-cover" />
                      <span className="absolute inset-0 bg-linear-to-t from-[#2b1b14]/90 via-[#2b1b14]/10 via-50% to-transparent" />
                      {slide.tag && (
                        // Only on the slide in the middle. On the faded ones it is too pale to read.
                        <span className={cn('absolute start-3 top-3 rounded-full px-3 py-1 text-sm font-bold transition-opacity duration-500 motion-reduce:transition-none', far > 0 && 'opacity-0', slide.tag === 'deal' ? 'bg-[#a94e5e]' : 'bg-[#c9a24b] text-[#2b1b14]')}>
                          {t(slide.tag === 'deal' ? 'tag' : 'popular')}
                        </span>
                      )}
                      <span className="absolute inset-x-0 bottom-0 flex flex-col p-4">
                        <span className="font-heading text-xl font-bold">{slide.name}</span>
                        <span className="font-bold text-[#e7c46a]">
                          {slide.price}
                          {slide.oldPrice && <s className="ms-2 text-sm font-normal text-[#fbf6ec]/80">{slide.oldPrice}</s>}
                        </span>
                      </span>
                    </Link>
                  </m.li>
                );
              })}
            </ul>
          </div>
        </MotionConfig>
      </LazyMotion>
    </section>
  );
}
