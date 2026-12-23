import { z } from 'zod';

const dateString = z
  .string()
  .pipe(z.iso.datetime({ offset: true }))
  .transform((value) => new Date(value));

export const createEventSchema = z.object({
  title: z.string().trim().min(1).max(200),
  date: dateString,
  totalSeats: z.number().int().positive(),
});

export const createBookingSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
});
