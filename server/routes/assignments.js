import { Router } from 'express';
import { load, save } from '../lib/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.get('/', (req, res) => {
  const db = load();
  const userId = req.user.id;
  const enrolledCourseIds = db.enrollments.filter(e => e.userId === userId).map(e => e.courseId);
  const list = db.assignments.filter(a => enrolledCourseIds.includes(a.courseId));
  res.json(list);
});

router.post('/submit/:assignmentId', (req, res) => {
  const db = load();
  const userId = req.user.id;
  const { assignmentId } = req.params;
  const { url, notes } = req.body || {};
  const a = db.assignments.find(x => x.id === assignmentId);
  if (!a) return res.status(404).json({ error: 'Assignment not found' });
  a.submissions = a.submissions || [];
  a.submissions.push({ id: uuidv4(), userId, url: url || '', notes: notes || '', submittedAt: new Date().toISOString() });
  save(db);
  res.json({ ok: true });
});

export default router;


