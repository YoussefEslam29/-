import { cacheLife, cacheTag } from 'next/cache';
import { catalogSourceName } from '@/features/catalog/source';
import { connectDb } from '@/lib/db';
import { SETTINGS_ID, SettingsModel } from '@/models/settings';
import { defaultSettings, toSettings, type RawSettings, type Settings } from './rules';

/** Straight from the database, for the dashboard and for the cart. */
export async function loadSettings(): Promise<Settings> {
  if (catalogSourceName(process.env) === 'sample') return defaultSettings;
  await connectDb();
  return toSettings(await SettingsModel.findById(SETTINGS_ID).lean<RawSettings>());
}

async function cachedSettings(): Promise<Settings> {
  'use cache';
  cacheLife('hours');
  cacheTag('settings');
  return loadSettings();
}

/** Never fails: without the database the site keeps her number, so clients can still reach her. */
export async function getSettings(): Promise<Settings> {
  return cachedSettings().catch(() => defaultSettings);
}
