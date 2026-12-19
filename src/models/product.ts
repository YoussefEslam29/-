import mongoose, { Schema } from 'mongoose';
import { textSchema } from './category';

const variantSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: textSchema, required: true },
    pricePiastres: { type: Number, default: null },
  },
  { _id: false, id: false },
);

const productSchema = new Schema(
  {
    _id: { type: String, required: true },
    categoryId: { type: String, required: true, index: true },
    name: { type: textSchema, required: true },
    description: textSchema,
    images: [String],
    variants: [variantSchema],
    noticeDays: { type: Number, default: 0 },
    soldOut: { type: Boolean, default: false },
    hidden: { type: Boolean, default: false },
    todayOn: String,
    video: String,
  },
  { timestamps: true },
);

export const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
