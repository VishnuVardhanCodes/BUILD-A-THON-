import { Router } from 'express';
import { load, save } from '../lib/db.js';

const router = Router();

router.get('/', (req, res) => {
  const db = load();
  res.json(db.courses);
});

router.post('/enroll/:courseId', (req, res) => {
  const userId = req.user.id;
  const { courseId } = req.params;
  const db = load();
  const course = db.courses.find(c => c.id === courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const exists = db.enrollments.find(e => e.userId === userId && e.courseId === courseId);
  if (!exists) {
    db.enrollments.push({ userId, courseId });
    save(db);
  }
  res.json({ ok: true });
});

router.get('/mine', (req, res) => {
  const userId = req.user.id;
  const db = load();
  const mine = db.enrollments
    .filter(e => e.userId === userId)
    .map(e => db.courses.find(c => c.id === e.courseId));
  res.json(mine);
});

export default router;


