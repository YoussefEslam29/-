import mongoose, { Schema } from 'mongoose';

/** One number per day, event and dish. The id holds all three, so adding 1 twice at once cannot make two documents. */
const counterSchema = new Schema({
  _id: { type: String, required: true },
  day: { type: String, required: true, index: true },
  event: { type: String, required: true },
  product: String,
  count: { type: Number, default: 0 },
});

export const CounterModel = mongoose.models.Counter || mongoose.model('Counter', counterSchema);
