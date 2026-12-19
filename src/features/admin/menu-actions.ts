'use server';

import { updateTag } from 'next/cache';
import { cairoDay } from '@/features/catalog/daily';
import { signature } from '@/lib/cloudinary-sign';
import { connectDb } from '@/lib/db';
import { newId } from '@/lib/ids';
import { CategoryModel } from '@/models/category';
import { ProductModel } from '@/models/product';
import { fail, ok, type ActionResult } from './result';
import { categoryInput, check, productInput } from './schemas';
import { changes, flagOf, idOf, staffAction } from './staff-action';

async function changeProduct(id: unknown, change: object): Promise<ActionResult> {
  await connectDb();
  const { matchedCount } = await ProductModel.updateOne({ _id: idOf(id) }, change);
  if (matchedCount === 0) return fail('gone');
  updateTag('catalog');
  return ok();
}

export async function setSoldOut(id: string, soldOut: boolean): Promise<ActionResult> {
  return staffAction('owner', () => changeProduct(id, { $set: { soldOut: flagOf(soldOut) } }));
}

/** Writes down the day itself, so the dish stops being "today's" at midnight without anyone doing anything. */
export async function setToday(id: string, on: boolean): Promise<ActionResult> {
  return staffAction('owner', () =>
    changeProduct(id, flagOf(on) ? { $set: { todayOn: cairoDay(new Date()) } } : { $unset: { todayOn: 1 } }));
}

export async function setProductHidden(id: string, hidden: boolean): Promise<ActionResult> {
  return staffAction('manager', () => changeProduct(id, { $set: { hidden: flagOf(hidden) } }));
}

/** Without an id it adds a product, which she may do too. Changing one is for the manager. */
export async function saveProduct(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return staffAction(id === null ? 'owner' : 'manager', async () => {
    const checked = check(productInput, input);
    if (!checked.ok) return fail('checkForm', checked.fields);
    await connectDb();
    if (!(await CategoryModel.exists({ _id: checked.value.categoryId }))) return fail('checkForm', { categoryId: 'needed' });

    const productId = id === null ? newId() : idOf(id);
    if (id === null) await ProductModel.create({ _id: productId, ...checked.value });
    else {
      const { matchedCount } = await ProductModel.updateOne({ _id: productId }, changes(checked.value));
      if (matchedCount === 0) return fail('gone');
    }
    updateTag('catalog');
    return ok(id === null ? 'added' : 'saved', { id: productId });
  });
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  return staffAction('manager', async () => {
    await connectDb();
    await ProductModel.deleteOne({ _id: idOf(id) });
    updateTag('catalog');
    return ok('deleted');
  });
}

export async function saveCategory(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return staffAction(id === null ? 'owner' : 'manager', async () => {
    const checked = check(categoryInput, input);
    if (!checked.ok) return fail('checkForm', checked.fields);
    await connectDb();

    const categoryId = id === null ? newId() : idOf(id);
    if (id === null) {
      const last = await CategoryModel.findOne().sort({ order: -1 }).lean<{ order: number }>();
      await CategoryModel.create({ _id: categoryId, ...checked.value, order: (last?.order ?? 0) + 1 });
    } else {
      const { matchedCount } = await CategoryModel.updateOne({ _id: categoryId }, changes(checked.value));
      if (matchedCount === 0) return fail('gone');
    }
    updateTag('catalog');
    return ok(id === null ? 'added' : 'saved', { id: categoryId });
  });
}

/** Swaps a category with its neighbour, and numbers them all again so no two share a place. */
export async function moveCategory(id: string, step: -1 | 1): Promise<ActionResult> {
  return staffAction('manager', async () => {
    const wanted = idOf(id);
    await connectDb();
    const ids = (await CategoryModel.find().sort({ order: 1, _id: 1 }).select('_id').lean<{ _id: string }[]>()).map(({ _id }) => _id);
    const from = ids.indexOf(wanted);
    const to = from + (step === 1 ? 1 : -1);
    if (from < 0) return fail('gone');
    if (to >= 0 && to < ids.length) {
      [ids[from], ids[to]] = [ids[to], ids[from]];
      await CategoryModel.bulkWrite(ids.map((_id, order) => ({ updateOne: { filter: { _id }, update: { $set: { order: order + 1 } } } })));
      updateTag('catalog');
    }
    return ok();
  });
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  return staffAction('manager', async () => {
    const categoryId = idOf(id);
    await connectDb();
    if (await ProductModel.exists({ categoryId })) return fail('categoryInUse');
    await CategoryModel.deleteOne({ _id: categoryId });
    updateTag('catalog');
    return ok('deleted');
  });
}

export type UploadPass = { url: string; fields: Record<string, string> };

/** Lets a signed-in phone send one photo straight to Cloudinary. It is good for an hour. */
export async function signUpload(): Promise<ActionResult<UploadPass>> {
  return staffAction('owner', async () => {
    const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
    if (!cloud || !key || !secret) return fail('photosNotReady');
    const signed = { allowed_formats: 'jpg,png,webp', folder: 'sonaa', timestamp: String(Math.floor(Date.now() / 1000)) };
    return ok('saved', {
      url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
      fields: { ...signed, api_key: key, signature: signature(signed, secret) },
    });
  });
}
