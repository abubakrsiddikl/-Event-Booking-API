import { model, Schema, type InferSchemaType } from 'mongoose';

const bookingSchema = new Schema(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true },
);

bookingSchema.index({ event: 1, email: 1 }, { unique: true });

export type BookingRecord = InferSchemaType<typeof bookingSchema>;
export const BookingModel = model('Booking', bookingSchema);
