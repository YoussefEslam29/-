'use client';

import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AreaBox, CheckBox, SelectBox, TextBox } from '@/components/site/form';
import { Button, buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { newId } from '@/lib/ids';
import { cn } from '@/lib/utils';
import { deleteProduct, saveProduct } from '../menu-actions';
import { EditForm } from './edit-form';
import { PhotoPicker } from './photo-picker';

export type ProductValues = {
  name: string; nameEn: string; categoryId: string; description: string; descriptionEn: string;
  images: string[]; video: string; variants: { id: string; label: string; labelEn: string; price: string }[];
  noticeDays: number; hidden: boolean;
};

const emptySize = () => ({ id: newId(), label: '', labelEn: '', price: '' });

type Props = { id: string | null; initial: ProductValues; categories: { id: string; name: string }[] };

export function ProductForm({ id, initial, categories }: Props) {
  const t = useTranslations('Admin.product');
  const photos = useTranslations('Admin.photos');

  return (
    <EditForm initial={initial} back="/admin/products"
      save={(values) => saveProduct(id, values)} remove={id === null ? undefined : () => deleteProduct(id)}
      added={(data, again) => (
        <div className="space-y-3">
          <Link href={`/p/${data?.id}`} className={cn(buttonVariants(), 'min-h-12 w-full text-base')}>{t('seeIt')}</Link>
          <Button variant="outline" className="min-h-12 w-full text-base" onClick={again}>{t('another')}</Button>
        </div>
      )}>
      {({ values, set, error, setWaiting }) => {
        const setSize = (index: number, change: Partial<ProductValues['variants'][number]>) =>
          set(({ variants }) => ({ variants: variants.map((item, place) => (place === index ? { ...item, ...change } : item)) }));

        return (
          <>
            <PhotoPicker label={t('photos')} images={values.images} max={6} error={error('images') ?? (error('images.0') && photos('failed'))} onBusy={setWaiting}
              onAdd={(url) => set(({ images }) => ({ images: [...images, url] }))}
              onRemove={(url) => set(({ images }) => ({ images: images.filter((item) => item !== url) }))} />
            <TextBox label={t('name')} value={values.name} error={error('name')} maxLength={80} dir="rtl" onChange={(event) => set({ name: event.target.value })} />
            <SelectBox label={t('category')} value={values.categoryId} error={error('categoryId')} onChange={(event) => set({ categoryId: event.target.value })}>
              <option value="">{t('chooseCategory')}</option>
              {categories.map(({ id: value, name }) => <option key={value} value={value}>{name}</option>)}
            </SelectBox>

            <fieldset className="space-y-3 rounded-2xl border p-4">
              <legend className="px-1 font-bold">{t('sizes')}</legend>
              {values.variants.map((size, index) => (
                <div key={size.id} className="flex items-start gap-2">
                  <div className="flex-1">
                    <TextBox label={t('size')} placeholder={t('sizeHint')} value={size.label} maxLength={60} dir="rtl" error={error(`variants.${index}.label`)}
                      onChange={(event) => setSize(index, { label: event.target.value })} />
                  </div>
                  <div className="w-28">
                    <TextBox label={t('price')} value={size.price} inputMode="decimal" dir="ltr" maxLength={20} error={error(`variants.${index}.price`)}
                      onChange={(event) => setSize(index, { price: event.target.value })} />
                  </div>
                  {values.variants.length > 1 && (
                    <button type="button" aria-label={`${t('removeSize')}: ${size.label || index + 1}`} className="mt-6 grid size-11 shrink-0 place-items-center rounded-full text-destructive hover:bg-accent"
                      onClick={() => set(({ variants }) => ({ variants: variants.filter(({ id: other }) => other !== size.id) }))}>
                      <Trash2 className="size-5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              <p className="text-sm text-muted-foreground">{t('priceHint')}</p>
              <button type="button" className="flex min-h-11 items-center gap-1 font-bold text-primary" onClick={() => set(({ variants }) => ({ variants: [...variants, emptySize()] }))}>
                <Plus className="size-5" aria-hidden="true" />{t('addSize')}
              </button>
            </fieldset>

            <AreaBox label={t('description')} value={values.description} error={error('description')} maxLength={600} dir="rtl" onChange={(event) => set({ description: event.target.value })} />
            <TextBox label={t('notice')} type="number" inputMode="numeric" min={0} max={60} value={String(values.noticeDays)} error={error('noticeDays')} className="w-24"
              onChange={(event) => set({ noticeDays: Number(event.target.value) })} />

            <details className="group rounded-2xl border px-4 py-2" open={error('video') ? true : undefined}>
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
                {t('more')}<ChevronDown className="size-5 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
              </summary>
              <div className="space-y-4 pt-3">
                <TextBox label={t('nameEn')} value={values.nameEn} error={error('nameEn')} maxLength={80} dir="ltr" lang="en" onChange={(event) => set({ nameEn: event.target.value })} />
                <AreaBox label={t('descriptionEn')} value={values.descriptionEn} error={error('descriptionEn')} maxLength={600} dir="ltr" lang="en" onChange={(event) => set({ descriptionEn: event.target.value })} />
                {values.variants.map((size, index) => size.label && (
                  <TextBox key={size.id} label={<>{t('sizeEn')}: <bdi>{size.label}</bdi></>} value={size.labelEn} maxLength={60} dir="ltr" lang="en" onChange={(event) => setSize(index, { labelEn: event.target.value })} />
                ))}
                <TextBox label={t('video')} hint={t('videoHint')} value={values.video} error={error('video')} type="url" dir="ltr" onChange={(event) => set({ video: event.target.value })} />
                <CheckBox label={t('hidden')} checked={values.hidden} onChange={(event) => set({ hidden: event.target.checked })} />
              </div>
            </details>
          </>
        );
      }}
    </EditForm>
  );
}
