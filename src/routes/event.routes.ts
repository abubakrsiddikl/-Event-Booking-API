import { Router } from 'express';
import {
  getEvents,
  postBooking,
  postEvent,
} from '../controllers/event.controller.js';

const eventRouter = Router();

eventRouter.post('/', postEvent);
eventRouter.get('/', getEvents);
eventRouter.post('/:id/book', postBooking);

export { eventRouter };
