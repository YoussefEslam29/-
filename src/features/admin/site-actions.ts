'use server';

import { updateTag } from 'next/cache';
import { cairoDay } from '@/features/catalog/daily';
import { connectDb } from '@/lib/db';
import { newId } from '@/lib/ids';
import { OfferModel } from '@/models/offer';
import { ReviewModel } from '@/models/review';
import { SETTINGS_ID, SettingsModel } from '@/models/settings';
import { fail, ok, type ActionResult } from './result';
import { awayInput, check, offerInput, reviewInput, settingsInput } from './schemas';
import { changes, idOf, staffAction } from './staff-action';

async function saveSettingsDocument(value: Record<string, unknown>): Promise<ActionResult> {
  await connectDb();
  await SettingsModel.updateOne({ _id: SETTINGS_ID }, changes(value), { upsert: true });
  updateTag('settings');
  return ok();
}

/** Pauses ordering until a day, or opens it again with an empty one. */
export async function setAway(until: string): Promise<ActionResult> {
  return staffAction('owner', async () => {
    const checked = check(awayInput, { until });
    if (!checked.ok) return fail('checkForm', checked.fields);
    const day = checked.value.until;
    if (day && day <= cairoDay(new Date())) return fail('checkForm', { until: 'badDay' });
    return saveSettingsDocument({ awayUntil: day || undefined });
  });
}

export async function saveSettings(input: unknown): Promise<ActionResult> {
  return staffAction('manager', async () => {
    const checked = check(settingsInput, input);
    return checked.ok ? saveSettingsDocument(checked.value) : fail('checkForm', checked.fields);
  });
}

type Kind = { model: typeof OfferModel; schema: typeof offerInput | typeof reviewInput; tag: 'offers' | 'reviews' };
const offers: Kind = { model: OfferModel, schema: offerInput, tag: 'offers' };
const reviews: Kind = { model: ReviewModel, schema: reviewInput, tag: 'reviews' };

async function save({ model, schema, tag }: Kind, id: string | null, input: unknown): Promise<ActionResult> {
  const checked = check(schema, input);
  if (!checked.ok) return fail('checkForm', checked.fields);
  await connectDb();
  if (id === null) await model.create({ _id: newId(), ...checked.value });
  else if ((await model.updateOne({ _id: idOf(id) }, changes(checked.value))).matchedCount === 0) return fail('gone');
  updateTag(tag);
  return ok(id === null ? 'added' : 'saved');
}

async function remove({ model, tag }: Kind, id: string): Promise<ActionResult> {
  await connectDb();
  await model.deleteOne({ _id: idOf(id) });
  updateTag(tag);
  return ok('deleted');
}

export async function saveOffer(id: string | null, input: unknown): Promise<ActionResult> {
  return staffAction('manager', () => save(offers, id, input));
}

export async function deleteOffer(id: string): Promise<ActionResult> {
  return staffAction('manager', () => remove(offers, id));
}

export async function saveReview(id: string | null, input: unknown): Promise<ActionResult> {
  return staffAction('manager', () => save(reviews, id, input));
}

export async function deleteReview(id: string): Promise<ActionResult> {
  return staffAction('manager', () => remove(reviews, id));
}
