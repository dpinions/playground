import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import eventsRouter from './routes/events.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/events', eventsRouter);

app.get('/', (req, res) => {
  res.json({ message: 'Industry Event Companion API' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
