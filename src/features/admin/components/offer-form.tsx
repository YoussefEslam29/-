'use client';

import { useTranslations } from 'next-intl';
import { AreaBox, CheckBox, TextBox } from '@/components/site/form';
import { deleteOffer, saveOffer } from '../site-actions';
import { EditForm } from './edit-form';
import { PhotoPicker } from './photo-picker';

export type OfferValues = {
  name: string; nameEn: string; price: string; oldPrice: string; contents: string; contentsEn: string;
  image: string; poster: string; firstDay: string; lastDay: string; hidden: boolean;
};

export function OfferForm({ id, initial }: { id: string | null; initial: OfferValues }) {
  const t = useTranslations('Admin.offer');

  return (
    <EditForm initial={initial} back="/admin/offers" save={(values) => saveOffer(id, values)} remove={id === null ? undefined : () => deleteOffer(id)}>
      {({ values, set, error, setWaiting }) => (
        <>
          <p className="rounded-2xl bg-accent p-3 text-sm">{t('waitingHint')}</p>
          <PhotoPicker label={t('image')} images={values.image ? [values.image] : []} error={error('image')} onBusy={setWaiting}
            onAdd={(image) => set({ image })} onRemove={() => set({ image: '' })} />
          <TextBox label={t('name')} value={values.name} error={error('name')} maxLength={80} dir="rtl" onChange={(event) => set({ name: event.target.value })} />
          <AreaBox label={t('contents')} hint={t('contentsHint')} value={values.contents} error={error('contents')} maxLength={300} dir="rtl" onChange={(event) => set({ contents: event.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextBox label={t('price')} value={values.price} error={error('price')} inputMode="decimal" dir="ltr" maxLength={20} onChange={(event) => set({ price: event.target.value })} />
            <TextBox label={t('oldPrice')} hint={t('oldPriceHint')} value={values.oldPrice} error={error('oldPrice')} inputMode="decimal" dir="ltr" maxLength={20} onChange={(event) => set({ oldPrice: event.target.value })} />
            <TextBox label={t('firstDay')} type="date" value={values.firstDay} error={error('firstDay')} onChange={(event) => set({ firstDay: event.target.value })} />
            <TextBox label={t('lastDay')} type="date" value={values.lastDay} error={error('lastDay')} onChange={(event) => set({ lastDay: event.target.value })} />
          </div>
          <PhotoPicker label={t('poster')} images={values.poster ? [values.poster] : []} error={error('poster')} onBusy={setWaiting}
            onAdd={(poster) => set({ poster })} onRemove={() => set({ poster: '' })} />
          <TextBox label={t('nameEn')} value={values.nameEn} error={error('nameEn')} maxLength={80} dir="ltr" lang="en" onChange={(event) => set({ nameEn: event.target.value })} />
          <AreaBox label={t('contentsEn')} value={values.contentsEn} error={error('contentsEn')} maxLength={300} dir="ltr" lang="en" onChange={(event) => set({ contentsEn: event.target.value })} />
          <CheckBox label={t('hidden')} checked={values.hidden} onChange={(event) => set({ hidden: event.target.checked })} />
        </>
      )}
    </EditForm>
  );
}
