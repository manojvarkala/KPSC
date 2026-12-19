import type { QuizQuestion, UserAnswers } from '../types';

export interface Attempt {
  at: string; // ISO date
  title: string;
  score: number;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  subjects: Record<string, { correct: number; total: number }>;
}

const KEY = 'kpsc_attempts_v1';
const PLAN_KEY = 'kpsc_study_plan_v1';

export function loadAttempts(): Attempt[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

export function recordAttempt(a: Omit<Attempt, 'at' | 'subjects'>, questions?: QuizQuestion[], answers: UserAnswers = {}) {
  const subjects: Attempt['subjects'] = {};
  (questions || []).forEach((q, i) => {
    const name = q.subject || q.topic || 'General';
    subjects[name] = subjects[name] || { correct: 0, total: 0 };
    subjects[name].total++;
    let correctIdx = Number(q.correctAnswerIndex); if (correctIdx === 0) correctIdx = 1;
    if (answers[i] !== undefined && Number(answers[i]) + 1 === correctIdx) subjects[name].correct++;
  });
  const attempts = loadAttempts();
  const now = new Date();
  // avoid double-record on re-render within 5 seconds for same test/score
  const last = attempts[attempts.length - 1];
  if (last && last.title === a.title && last.score === a.score && last.total === a.total && now.getTime() - new Date(last.at).getTime() < 5000) return attempts;
  attempts.push({ ...a, subjects, at: now.toISOString() });
  try { localStorage.setItem(KEY, JSON.stringify(attempts.slice(-200))); } catch {}
  return attempts;
}

export function computeStats(attempts: Attempt[]) {
  const tests = attempts.length;
  const questions = attempts.reduce((s, a) => s + a.total, 0);
  const correct = attempts.reduce((s, a) => s + a.correct, 0);
  const accuracy = questions ? Math.round((correct / questions) * 100) : 0;
  const avgScore = tests ? Math.round(attempts.reduce((s, a) => s + (a.total ? (a.score / a.total) * 100 : 0), 0) / tests) : 0;
  const best = tests ? Math.max(...attempts.map(a => a.total ? Math.round((a.score / a.total) * 100) : 0)) : 0;
  // streak: consecutive days ending today or yesterday
  const days = new Set(attempts.map(a => a.at.slice(0, 10)));
  let streak = 0; const d = new Date();
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) { streak++; d.setDate(d.getDate() - 1); }
  const subj: Record<string, { correct: number; total: number }> = {};
  attempts.forEach(a => Object.entries(a.subjects || {}).forEach(([k, v]) => {
    subj[k] = subj[k] || { correct: 0, total: 0 }; subj[k].correct += v.correct; subj[k].total += v.total;
  }));
  const weak = Object.entries(subj).filter(([, v]) => v.total >= 3)
    .map(([name, v]) => ({ name, pct: Math.round((v.correct / v.total) * 100), total: v.total }))
    .sort((a, b) => a.pct - b.pct).slice(0, 4);
  const strong = Object.entries(subj).filter(([, v]) => v.total >= 3)
    .map(([name, v]) => ({ name, pct: Math.round((v.correct / v.total) * 100) }))
    .sort((a, b) => b.pct - a.pct).slice(0, 3);
  return { tests, questions, accuracy, avgScore, best, streak, weak, strong };
}

export interface StudyPlan { examName: string; examDate: string; dailyQuestions: number; }
export function loadPlan(): StudyPlan | null {
  try { return JSON.parse(localStorage.getItem(PLAN_KEY) || 'null'); } catch { return null; }
}
export function savePlan(p: StudyPlan) { try { localStorage.setItem(PLAN_KEY, JSON.stringify(p)); } catch {} }
export function daysLeft(dateStr: string) {
  const ms = new Date(dateStr + 'T00:00:00').getTime() - new Date(new Date().toDateString()).getTime();
  return Math.round(ms / 86400000);
}
