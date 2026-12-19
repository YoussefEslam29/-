'use client';

import { Camera, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { Photo } from '@/components/site/photo';
import { cn } from '@/lib/utils';
import type { NoticeKey } from '../result';
import { uploadPhoto } from '../upload';

type Props = {
  label: string;
  hint?: string;
  error?: string;
  images: string[];
  max?: number;
  onAdd: (url: string) => void;
  onRemove: (url: string) => void;
  /** Told when an upload starts and ends, so the form is not saved without its photo. */
  onBusy: (busy: boolean) => void;
};

export function PhotoPicker({ label, hint, error, images, max = 1, onAdd, onRemove, onBusy }: Props) {
  const t = useTranslations('Admin.photos');
  const notices = useTranslations('Admin.notices');
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<NoticeKey>();
  const message = problem ? (problem === 'failed' ? t('failed') : notices(problem)) : error;

  async function add(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    onBusy(true);
    setProblem(undefined);
    const result = await uploadPhoto(file);
    if ('url' in result) onAdd(result.url);
    else setProblem(result.problem);
    setBusy(false);
    onBusy(false);
  }

  return (
    <div className="space-y-2">
      <p id={`${id}-label`} className="text-sm font-medium">{label}</p>
      {images.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {images.map((src, index) => (
            <li key={src} className="relative size-28 overflow-hidden rounded-2xl border">
              <Photo src={src} alt={t('alt', { number: index + 1 })} sizes="112px" />
              <button type="button" onClick={() => onRemove(src)} aria-label={t('remove', { number: index + 1 })}
                className="absolute end-1 bottom-1 grid size-11 place-items-center rounded-full bg-background/90 text-destructive shadow">
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {images.length < max && (
        <label className={cn('flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-primary bg-card p-3 font-medium text-primary focus-within:ring-3 focus-within:ring-ring/50',
          busy && 'cursor-wait opacity-60')}>
          <Camera className="size-7" aria-hidden="true" />
          {busy ? t('uploading') : t(images.length > 0 ? 'more' : 'choose')}
          {/* These types, and not image/*, make an iPhone hand over a jpeg instead of its own format. */}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy}
            aria-describedby={`${id}-label${message || hint ? ` ${id}-note` : ''}`}
            onChange={(event) => { void add(event.target.files?.[0]); event.target.value = ''; }} />
        </label>
      )}
      <p id={`${id}-note`} role="status" className={cn('text-sm empty:hidden', message ? 'font-medium text-destructive' : 'text-muted-foreground')}>{message ?? hint}</p>
    </div>
  );
}
