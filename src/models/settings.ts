import mongoose, { Schema } from 'mongoose';
import { textSchema } from './category';

/** There is one document, with this id. */
export const SETTINGS_ID = 'site';

const settingsSchema = new Schema({
  _id: { type: String, default: SETTINGS_ID },
  whatsapp: String,
  group: String,
  cash: Boolean,
  instapay: Boolean,
  tagline: textSchema,
  story: textSchema,
  delivery: textSchema,
  awayUntil: String,
});

export const SettingsModel = mongoose.models.Settings || mongoose.model('Settings', settingsSchema, 'settings');
