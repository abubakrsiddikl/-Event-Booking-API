import { model, Schema, type InferSchemaType } from 'mongoose';

const eventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    totalSeats: { type: Number, required: true, min: 1 },
    bookedSeats: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true },
);

export type EventRecord = InferSchemaType<typeof eventSchema>;
export const EventModel = model('Event', eventSchema);
