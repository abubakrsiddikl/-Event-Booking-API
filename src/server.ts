import 'dotenv/config';
import { app } from './app.js';
import { connectToDatabase } from './config/database.js';

const port = Number(process.env.PORT ?? 3000);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error('MONGODB_URI is required');
}

await connectToDatabase(mongoUri);
app.listen(port, () => {
  console.log(`Event Booking API listening on port ${port}`);
});
