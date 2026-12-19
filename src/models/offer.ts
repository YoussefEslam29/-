import mongoose, { Schema } from 'mongoose';
import { textSchema } from './category';

const offerSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: textSchema, required: true },
    pricePiastres: { type: Number, required: true },
    oldPricePiastres: Number,
    contents: textSchema,
    image: String,
    poster: String,
    firstDay: String,
    lastDay: String,
    hidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const OfferModel = mongoose.models.Offer || mongoose.model('Offer', offerSchema);
