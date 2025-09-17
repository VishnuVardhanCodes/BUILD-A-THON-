import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRouter from './routes/auth.js';
import coursesRouter from './routes/courses.js';
import assignmentsRouter from './routes/assignments.js';
import { authRequired } from './lib/middleware.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ ok: true, name: 'Student Portal API' });
});

app.use('/auth', authRouter);
app.use('/courses', authRequired, coursesRouter);
app.use('/assignments', authRequired, assignmentsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));


