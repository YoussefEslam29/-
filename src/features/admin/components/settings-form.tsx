'use client';

import { useTranslations } from 'next-intl';
import { AreaBox, CheckBox, TextBox } from '@/components/site/form';
import { saveSettings } from '../site-actions';
import { EditForm } from './edit-form';

export type SettingsValues = {
  whatsapp: string; group: string; cash: boolean; instapay: boolean;
  tagline: string; taglineEn: string; story: string; storyEn: string; delivery: string; deliveryEn: string;
};

/** `originals` are the site's own words, shown in an empty box so it is clear what clients read now. */
export function SettingsForm({ initial, originals }: { initial: SettingsValues; originals: { tagline: string; story: string; delivery: string } }) {
  const t = useTranslations('Admin.settings');

  return (
    <EditForm initial={initial} save={saveSettings}>
      {({ values, set, error }) => (
        <>
          <TextBox label={t('whatsapp')} hint={t('whatsappHint')} value={values.whatsapp} error={error('whatsapp')} type="tel" dir="ltr" maxLength={30} onChange={(event) => set({ whatsapp: event.target.value })} />
          <TextBox label={t('group')} hint={t('groupHint')} value={values.group} error={error('group')} type="url" dir="ltr" onChange={(event) => set({ group: event.target.value })} />
          <fieldset>
            <legend className="font-bold">{t('pay')}</legend>
            <CheckBox label={t('cash')} checked={values.cash} error={error('cash')} onChange={(event) => set({ cash: event.target.checked })} />
            <CheckBox label={t('instapay')} checked={values.instapay} onChange={(event) => set({ instapay: event.target.checked })} />
          </fieldset>
          <fieldset className="space-y-4">
            <legend className="font-bold">{t('texts')}</legend>
            <p className="text-sm text-muted-foreground">{t('textsHint')}</p>
            {(['tagline', 'story', 'delivery'] as const).map((name) => (
              <div key={name} className="space-y-3">
                <AreaBox label={`${t(name)} ${t('ar')}`} value={values[name]} error={error(name)} placeholder={originals[name]} rows={name === 'story' ? 4 : 2} dir="rtl"
                  onChange={(event) => set({ [name]: event.target.value })} />
                <AreaBox label={`${t(name)} ${t('en')}`} value={values[`${name}En`]} error={error(`${name}En`)} rows={name === 'story' ? 4 : 2} dir="ltr" lang="en"
                  onChange={(event) => set({ [`${name}En`]: event.target.value })} />
              </div>
            ))}
          </fieldset>
        </>
      )}
    </EditForm>
  );
}
