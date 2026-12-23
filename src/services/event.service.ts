import mongoose from 'mongoose';
import { BookingModel } from '../models/booking.model.js';
import { EventModel } from '../models/event.model.js';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export async function createEvent(input: {
  title: string;
  date: Date;
  totalSeats: number;
}) {
  return EventModel.create(input);
}

export async function listEvents() {
  return EventModel.find().sort({ date: 1 }).lean();
}

export async function bookEvent(
  eventId: string,
  input: { name: string; email: string },
) {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new HttpError(400, 'Invalid event id');
  }

  const session = await mongoose.startSession();
  let booking: Awaited<ReturnType<typeof BookingModel.create>>[number] | undefined;

  try {
    await session.withTransaction(async () => {
      const event = await EventModel.findById(eventId).session(session);
      if (!event) {
        throw new HttpError(404, 'Event not found');
      }

      const existingBooking = await BookingModel.exists({
        event: event._id,
        email: input.email,
      }).session(session);

      if (existingBooking) {
        throw new HttpError(409, 'This email has already booked this event');
      }

      const updatedEvent = await EventModel.findOneAndUpdate(
        { _id: event._id, $expr: { $lt: ['$bookedSeats', '$totalSeats'] } },
        { $inc: { bookedSeats: 1 } },
        { returnDocument: 'after', session },
      );

      if (!updatedEvent) {
        throw new HttpError(409, 'Event is fully booked');
      }

      [booking] = await BookingModel.create(
        [{ event: event._id, name: input.name, email: input.email }],
        { session },
      );
    });
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      throw new HttpError(409, 'This email has already booked this event');
    }

    throw error;
  } finally {
    await session.endSession();
  }

  return booking;
}
