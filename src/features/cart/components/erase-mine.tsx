'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cartStore, useCart, useClient } from '../store';

/** Takes the cart, the name and the address off this phone. */
export function EraseMine() {
  const t = useTranslations('Cart');
  const cart = useCart();
  const client = useClient();
  const [asking, setAsking] = useState(false);
  const [erased, setErased] = useState(false);
  const something = Boolean(cart?.length || client?.name || client?.address || client?.note);

  return (
    <div className="space-y-2 text-center text-sm text-muted-foreground">
      <p>{t('privacy')}</p>
      {asking ? (
        <div className="space-y-2">
          <p className="font-medium text-foreground">{t('eraseSure')}</p>
          <div className="flex justify-center gap-2">
            <Button variant="destructive" className="min-h-11 px-5" onClick={() => { cartStore.eraseAll(); setAsking(false); setErased(true); }}>{t('eraseYes')}</Button>
            <Button variant="outline" className="min-h-11 px-5" onClick={() => setAsking(false)}>{t('eraseNo')}</Button>
          </div>
        </div>
      ) : something ? (
        <button type="button" className="min-h-11 px-4 underline underline-offset-4" onClick={() => { setErased(false); setAsking(true); }}>{t('erase')}</button>
      ) : null}
      <p role="status" className="font-medium text-foreground">{erased && !something ? t('erased') : ''}</p>
    </div>
  );
}
