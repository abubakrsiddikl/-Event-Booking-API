import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { errorHandler } from '../src/middleware/error-handler.js';
import { BookingModel } from '../src/models/booking.model.js';
import { EventModel } from '../src/models/event.model.js';
import { eventRouter } from '../src/routes/event.routes.js';

const replSet = await MongoMemoryReplSet.create({
  replSet: { count: 1 },
});
const app = express();
app.use(express.json());
app.use('/api/events', eventRouter);
app.use(errorHandler);
let server: ReturnType<typeof app.listen>;
let baseUrl: string;

before(async () => {
  await mongoose.connect(replSet.getUri());
  await BookingModel.init();
  server = app.listen(0);
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await mongoose.disconnect();
  await replSet.stop();
});

test('validates event input and lists created events', async () => {
  const invalid = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: '  ', date: 'not-a-date', totalSeats: 0 }),
  });
  assert.equal(invalid.status, 400);

  const created = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      title: 'Launch event',
      date: '2030-01-01T10:00:00.000Z',
      totalSeats: 1,
    }),
  });
  assert.equal(created.status, 201);
  const event = (await created.json()) as { _id: string; title: string };
  assert.equal(event.title, 'Launch event');

  const listed = await fetch(`${baseUrl}/api/events`);
  assert.equal(listed.status, 200);
  assert.equal((await listed.json() as Array<{ _id: string }>).length, 1);
});

test('returns 404 for missing events and prevents duplicate/full bookings', async () => {
  const missing = await fetch(`${baseUrl}/api/events/000000000000000000000001/book`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'A User', email: 'a@example.com' }),
  });
  assert.equal(missing.status, 404);

  const event = await EventModel.create({
    title: 'Single seat',
    date: new Date('2030-01-01T10:00:00.000Z'),
    totalSeats: 1,
  });
  const url = `${baseUrl}/api/events/${event.id}/book`;
  const book = (email: string) =>
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'A User', email }),
    });

  const first = await book('FIRST@example.com');
  assert.equal(first.status, 201);
  const duplicate = await book('first@example.com');
  assert.equal(duplicate.status, 409);
  const full = await book('second@example.com');
  assert.equal(full.status, 409);
  assert.equal(await BookingModel.countDocuments({ event: event._id }), 1);
  assert.equal((await EventModel.findById(event._id))?.bookedSeats, 1);
});

test('concurrent bookings cannot exceed the event seat capacity', async () => {
  const event = await EventModel.create({
    title: 'Concurrent event',
    date: new Date('2030-01-01T10:00:00.000Z'),
    totalSeats: 1,
  });
  const responses = await Promise.all(
    Array.from({ length: 5 }, (_, index) =>
      fetch(`${baseUrl}/api/events/${event.id}/book`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: `Attendee ${index}`,
          email: `attendee${index}@example.com`,
        }),
      }),
    ),
  );

  assert.equal(responses.filter((response) => response.status === 201).length, 1);
  assert.equal(responses.filter((response) => response.status === 409).length, 4);
  assert.equal(await BookingModel.countDocuments({ event: event._id }), 1);
  assert.equal((await EventModel.findById(event._id))?.bookedSeats, 1);
});
