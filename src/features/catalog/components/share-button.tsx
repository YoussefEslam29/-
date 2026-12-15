'use client';

import { Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function ShareButton({ title }: { title: string }) {
  const t = useTranslations('Product');
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      // Closing the share sheet rejects; that is not an error.
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // The browsers inside Facebook and similar apps may block both. WhatsApp still works.
      window.location.href = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
    }
  }

  return (
    <Button variant="outline" className="min-h-11" onClick={share}>
      <Share2 className="size-4" aria-hidden="true" />
      <span aria-live="polite">{copied ? t('copied') : t('share')}</span>
    </Button>
  );
}
