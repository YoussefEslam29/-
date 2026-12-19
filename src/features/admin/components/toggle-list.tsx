'use client';

import { Check } from 'lucide-react';
import { useOptimistic } from 'react';
import { Photo } from '@/components/site/photo';
import { cn } from '@/lib/utils';
import { setSoldOut, setToday } from '../menu-actions';
import { useAction } from './use-action';

export type ToggleGroup = { id: string; name: string; items: { id: string; name: string; image?: string; on: boolean }[] };

const actions = { soldOut: setSoldOut, today: setToday };

/** One big button per dish. The change shows at once and goes back if it could not be saved. */
export function ToggleList({ kind, groups, on, off }: { kind: keyof typeof actions; groups: ToggleGroup[]; on: string; off: string }) {
  const { run, notice } = useAction();
  const [shown, change] = useOptimistic(groups, (now, change: { id: string; on: boolean }) =>
    now.map((group) => ({ ...group, items: group.items.map((item) => (item.id === change.id ? { ...item, on: change.on } : item)) })));

  return (
    <>
      {shown.map((group) => (
        <section key={group.id} className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-primary">{group.name}</h2>
          <ul className="space-y-2">
            {group.items.map((item) => (
              <li key={item.id}>
                <button type="button" aria-pressed={item.on}
                  onClick={() => run(() => actions[kind](item.id, !item.on), { before: () => change({ id: item.id, on: !item.on }) })}
                  className={cn('flex min-h-18 w-full items-center gap-3 rounded-2xl border bg-card p-2 pe-4 text-start transition-transform active:scale-[0.98] motion-reduce:transition-none',
                    item.on && 'border-primary bg-accent')}>
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg"><Photo src={item.image} alt="" sizes="56px" /></span>
                  <span className="flex-1 text-lg font-bold">{item.name}</span>
                  <span className={cn('flex items-center gap-1 text-sm', item.on ? 'font-bold text-accent-foreground' : 'text-muted-foreground')}>
                    {item.on && <Check className="size-4" aria-hidden="true" />}{item.on ? on : off}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {notice}
    </>
  );
}
