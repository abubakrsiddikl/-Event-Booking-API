import express from 'express';
import { errorHandler } from './middleware/error-handler.js';
import { eventRouter } from './routes/event.routes.js';

export const app = express();

app.use(express.json());
app.use('/api/events', eventRouter);
app.use(errorHandler);
