// What the admin screens may save. Used on the server only, inside the actions.
import { z } from 'zod';
import type { LocalizedText } from '@/features/catalog/types';
import { isOurPhoto, isOurVideo } from '@/lib/cloudinary';
import { newId } from '@/lib/ids';
import { parsePounds, waNumber } from '@/lib/input';

/** Keys of `Admin.fields` in the messages. */
export type FieldError =
  | 'needed' | 'sizeNeeded' | 'badPrice' | 'badVideo' | 'badPhoto' | 'badDay' | 'badPhone' | 'badGroup'
  | 'oldPriceLower' | 'lastBeforeFirst' | 'agreeFirst' | 'payNeeded' | 'wrong';

export type Checked<T> = { ok: true; value: T } | { ok: false; fields: Record<string, FieldError> };

const cloud = () => process.env.CLOUDINARY_CLOUD_NAME;

const needed = (max: number) => z.string().trim().min(1, 'needed').max(max);
const optional = (max: number) => z.string().trim().max(max).default('');
const photo = z.string().refine((url) => isOurPhoto(url, cloud()), 'badPhoto');
const optionalPhoto = z.union([z.literal(''), photo]).default('');
const day = z.union([
  z.literal(''),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'badDay').refine((value) => {
    const date = new Date(`${value}T12:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value); // 31 February becomes 3 March
  }, 'badDay'),
]).default('');

const words = (ar: string, en: string): LocalizedText => (en ? { ar, en } : { ar });
const maybeWords = (ar: string, en: string) => (ar ? words(ar, en) : undefined);

const size = z.object({ id: z.string().max(40), label: optional(60), labelEn: optional(60), price: z.string().max(20) })
  .transform(({ id, label, labelEn, price }, context) => {
    const pricePiastres = parsePounds(price);
    if (pricePiastres === undefined) context.addIssue({ code: 'custom', message: 'badPrice', path: ['price'] });
    else if (pricePiastres !== null && !label) context.addIssue({ code: 'custom', message: 'sizeNeeded', path: ['label'] });
    return { id, label: words(label, labelEn), pricePiastres: pricePiastres ?? null };
  });

export const productInput = z.object({
  name: needed(80), nameEn: optional(80), categoryId: needed(40),
  description: optional(600), descriptionEn: optional(600),
  images: z.array(photo).max(6).default([]),
  video: z.union([z.literal(''), z.string().refine((url) => isOurVideo(url, cloud()), 'badVideo')]).default(''),
  variants: z.array(size).max(12).default([]),
  noticeDays: z.number().int().min(0).max(60).default(0),
  hidden: z.boolean().default(false),
}).transform(({ name, nameEn, description, descriptionEn, video, variants, ...rest }) => {
  const used = new Set<string>();
  return {
    ...rest,
    name: words(name, nameEn),
    description: maybeWords(description, descriptionEn),
    video: video || undefined,
    variants: variants.filter(({ label }) => label.ar).map((variant) => {
      const id = variant.id && !used.has(variant.id) ? variant.id : newId();
      used.add(id);
      return { ...variant, id };
    }),
  };
});

export const categoryInput = z.object({
  name: needed(40), nameEn: optional(40), description: optional(300), descriptionEn: optional(300),
  image: optionalPhoto, hidden: z.boolean().default(false),
}).transform(({ name, nameEn, description, descriptionEn, image, hidden }) => ({
  name: words(name, nameEn), description: maybeWords(description, descriptionEn), image: image || undefined, hidden,
}));

export const offerInput = z.object({
  name: needed(80), nameEn: optional(80), price: z.string().max(20), oldPrice: z.string().max(20).default(''),
  contents: optional(300), contentsEn: optional(300), image: optionalPhoto, poster: optionalPhoto,
  firstDay: day, lastDay: day, hidden: z.boolean().default(false),
}).transform((offer, context) => {
  const issue = (path: string, message: FieldError) => context.addIssue({ code: 'custom', message, path: [path] });
  const price = parsePounds(offer.price);
  const oldPrice = parsePounds(offer.oldPrice);
  if (price === null) issue('price', 'needed');
  if (price === undefined) issue('price', 'badPrice');
  if (oldPrice === undefined) issue('oldPrice', 'badPrice');
  if (price && oldPrice && oldPrice <= price) issue('oldPrice', 'oldPriceLower');
  if (offer.firstDay && offer.lastDay && offer.lastDay < offer.firstDay) issue('lastDay', 'lastBeforeFirst');

  return {
    name: words(offer.name, offer.nameEn),
    pricePiastres: price ?? 0,
    oldPricePiastres: oldPrice ?? undefined,
    contents: maybeWords(offer.contents, offer.contentsEn),
    image: offer.image || undefined,
    poster: offer.poster || undefined,
    firstDay: offer.firstDay || undefined,
    lastDay: offer.lastDay || undefined,
    hidden: offer.hidden,
  };
});

export const reviewInput = z.object({
  name: needed(40), text: optional(600), image: optionalPhoto,
  agreed: z.boolean().default(false), published: z.boolean().default(false),
}).transform((review, context) => {
  if (!review.text && !review.image) context.addIssue({ code: 'custom', message: 'needed', path: ['text'] });
  if (review.published && !review.agreed) context.addIssue({ code: 'custom', message: 'agreeFirst', path: ['agreed'] });
  return { ...review, text: review.text || undefined, image: review.image || undefined };
});

export const settingsInput = z.object({
  whatsapp: z.string().max(30).transform(waNumber).refine((number) => /^\d{10,15}$/.test(number), 'badPhone'),
  group: z.union([z.literal(''), z.string().trim().regex(/^https:\/\/chat\.whatsapp\.com\/[\w-]+$/, 'badGroup')]),
  cash: z.boolean(), instapay: z.boolean(),
  tagline: optional(120), taglineEn: optional(120), story: optional(1000), storyEn: optional(1000),
  delivery: optional(300), deliveryEn: optional(300),
}).transform(({ whatsapp, group, cash, instapay, ...text }, context) => {
  if (!cash && !instapay) context.addIssue({ code: 'custom', message: 'payNeeded', path: ['cash'] });
  return {
    whatsapp, group, cash, instapay,
    tagline: maybeWords(text.tagline, text.taglineEn),
    story: maybeWords(text.story, text.storyEn),
    delivery: maybeWords(text.delivery, text.deliveryEn),
  };
});

export const awayInput = z.object({ until: day });

const known = new Set<string>([
  'needed', 'sizeNeeded', 'badPrice', 'badVideo', 'badPhoto', 'badDay', 'badPhone', 'badGroup',
  'oldPriceLower', 'lastBeforeFirst', 'agreeFirst', 'payNeeded',
] satisfies FieldError[]);

// A box that accepts "empty or something" reports both refusals. The useful one is the text we wrote ourselves.
function ownMessage(issue: z.core.$ZodIssue): FieldError {
  if (known.has(issue.message)) return issue.message as FieldError;
  const inside = issue.code === 'invalid_union' ? issue.errors.flat().map(ownMessage) : [];
  return inside.find((message) => message !== 'wrong') ?? 'wrong';
}

export function check<Schema extends z.ZodType>(schema: Schema, input: unknown): Checked<z.output<Schema>> {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, value: result.data };
  const fields: Record<string, FieldError> = {};
  for (const issue of result.error.issues) fields[issue.path.join('.')] ??= ownMessage(issue);
  return { ok: false, fields };
}
