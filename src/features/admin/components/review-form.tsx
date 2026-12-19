'use client';

import { useTranslations } from 'next-intl';
import { AreaBox, CheckBox, TextBox } from '@/components/site/form';
import { deleteReview, saveReview } from '../site-actions';
import { EditForm } from './edit-form';
import { PhotoPicker } from './photo-picker';

export type ReviewValues = { name: string; text: string; image: string; agreed: boolean; published: boolean };

export function ReviewForm({ id, initial }: { id: string | null; initial: ReviewValues }) {
  const t = useTranslations('Admin.review');

  return (
    <EditForm initial={initial} back="/admin/reviews" save={(values) => saveReview(id, values)} remove={id === null ? undefined : () => deleteReview(id)}>
      {({ values, set, error, setWaiting }) => (
        <>
          <TextBox label={t('name')} value={values.name} error={error('name')} maxLength={40} dir="auto" onChange={(event) => set({ name: event.target.value })} />
          <AreaBox label={t('text')} value={values.text} error={error('text')} maxLength={600} dir="auto" onChange={(event) => set({ text: event.target.value })} />
          <PhotoPicker label={t('image')} hint={t('imageHint')} images={values.image ? [values.image] : []} error={error('image')} onBusy={setWaiting}
            onAdd={(image) => set({ image })} onRemove={() => set({ image: '' })} />
          <CheckBox label={t('agreed')} checked={values.agreed} error={error('agreed')} onChange={(event) => set({ agreed: event.target.checked })} />
          <CheckBox label={t('published')} checked={values.published} onChange={(event) => set({ published: event.target.checked })} />
        </>
      )}
    </EditForm>
  );
}
