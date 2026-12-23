import type { NextFunction, Request, Response } from 'express';
import {
  createBookingSchema,
  createEventSchema,
} from '../validators/event.validator.js';
import {
  bookEvent,
  createEvent,
  listEvents,
} from '../services/event.service.js';

export async function postEvent(req: Request, res: Response, next: NextFunction) {
  const result = createEventSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: 'Invalid event data', details: result.error.flatten() });
    return;
  }

  try {
    const event = await createEvent(result.data);
    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
}

export async function getEvents(_req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json(await listEvents());
  } catch (error) {
    next(error);
  }
}

export async function postBooking(req: Request, res: Response, next: NextFunction) {
  const result = createBookingSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: 'Invalid booking data', details: result.error.flatten() });
    return;
  }

  const eventId = req.params.id;
  if (typeof eventId !== 'string') {
    res.status(400).json({ error: 'Invalid event id' });
    return;
  }

  try {
    const booking = await bookEvent(eventId, result.data);
    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
}
