import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'server', 'data');
const DATA_FILE = join(DATA_DIR, 'db.json');

const DEFAULT_DATA = {
  users: [],
  courses: [
    { id: 'CS101', title: 'Intro to Computer Science', desc: 'Foundations of computing and programming.' },
    { id: 'MA201', title: 'Calculus II', desc: 'Sequences, series, and integration.' },
    { id: 'PH150', title: 'Physics I', desc: 'Mechanics, motion, and energy.' },
    { id: 'EN110', title: 'Academic Writing', desc: 'Clarity, structure, and style.' },
    { id: 'HI210', title: 'World History', desc: 'Civilizations and global events.' },
    { id: 'CS220', title: 'Data Structures', desc: 'Lists, trees, graphs, and algorithms.' }
  ],
  enrollments: [],
  assignments: [
    { id: 'A1', courseId: 'CS220', name: 'Binary Trees', due: '2025-09-21', submissions: [] },
    { id: 'A2', courseId: 'MA201', name: 'Series Worksheet', due: '2025-09-19', submissions: [] },
    { id: 'A3', courseId: 'PH150', name: 'Lab Report 2', due: '2025-09-25', submissions: [] },
    { id: 'A4', courseId: 'EN110', name: 'Essay Draft', due: '2025-09-22', submissions: [] }
  ]
};

export function load() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(DATA_FILE)) writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2));
  const raw = readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

export function save(db) {
  writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}


