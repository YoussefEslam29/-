'use client';

import { useTranslations } from 'next-intl';
import { AreaBox, CheckBox, TextBox } from '@/components/site/form';
import { Button } from '@/components/ui/button';
import { deleteCategory, saveCategory } from '../menu-actions';
import { EditForm } from './edit-form';
import { PhotoPicker } from './photo-picker';

export type CategoryValues = { name: string; nameEn: string; description: string; descriptionEn: string; image: string; hidden: boolean };

export function CategoryForm({ id, initial }: { id: string | null; initial: CategoryValues }) {
  const t = useTranslations('Admin.category');
  const product = useTranslations('Admin.product');

  return (
    <EditForm initial={initial} back="/admin/categories"
      save={(values) => saveCategory(id, values)} remove={id === null ? undefined : () => deleteCategory(id)}
      added={(_, again) => <Button variant="outline" className="min-h-12 w-full text-base" onClick={again}>{t('another')}</Button>}>
      {({ values, set, error, setWaiting }) => (
        <>
          <PhotoPicker label={t('photo')} images={values.image ? [values.image] : []} error={error('image')} onBusy={setWaiting}
            onAdd={(image) => set({ image })} onRemove={() => set({ image: '' })} />
          <TextBox label={t('name')} value={values.name} error={error('name')} maxLength={40} dir="rtl" onChange={(event) => set({ name: event.target.value })} />
          <TextBox label={product('nameEn')} value={values.nameEn} error={error('nameEn')} maxLength={40} dir="ltr" lang="en" onChange={(event) => set({ nameEn: event.target.value })} />
          <AreaBox label={product('description')} value={values.description} error={error('description')} maxLength={300} dir="rtl" onChange={(event) => set({ description: event.target.value })} />
          <AreaBox label={product('descriptionEn')} value={values.descriptionEn} error={error('descriptionEn')} maxLength={300} dir="ltr" lang="en" onChange={(event) => set({ descriptionEn: event.target.value })} />
          <CheckBox label={product('hidden')} checked={values.hidden} onChange={(event) => set({ hidden: event.target.checked })} />
        </>
      )}
    </EditForm>
  );
}
