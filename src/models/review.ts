import mongoose, { Schema } from 'mongoose';

const reviewSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    text: String,
    image: String,
    agreed: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ReviewModel = mongoose.models.Review || mongoose.model('Review', reviewSchema);
