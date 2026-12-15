import mongoose, { Schema } from 'mongoose';

export const textSchema = new Schema(
  { ar: { type: String, required: true }, en: String },
  { _id: false },
);

const categorySchema = new Schema({
  _id: { type: String, required: true },
  name: { type: textSchema, required: true },
  description: textSchema,
  image: String,
  order: { type: Number, default: 0 },
  hidden: { type: Boolean, default: false },
});

export const CategoryModel =
  mongoose.models.Category || mongoose.model('Category', categorySchema);
