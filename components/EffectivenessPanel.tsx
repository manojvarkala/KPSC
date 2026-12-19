import React, { useMemo, useState } from 'react';
import { loadAttempts, computeStats, loadPlan, savePlan, daysLeft } from '../lib/progress';
import type { Page } from '../types';

const EffectivenessPanel: React.FC<{ onNavigate: (p: Page) => void; onStartStudy: (t: string) => void }> = ({ onNavigate, onStartStudy }) => {
  const attempts = useMemo(loadAttempts, []);
  const s = useMemo(() => computeStats(attempts), [attempts]);
  const [plan, setPlan] = useState(loadPlan);
  const [examName, setExamName] = useState(plan?.examName || 'Kerala PSC LDC');
  const [examDate, setExamDate] = useState(plan?.examDate || '');
  const [daily, setDaily] = useState(plan?.dailyQuestions || 50);
  const left = plan?.examDate ? daysLeft(plan.examDate) : null;

  const save = () => { if (!examDate) return; const p = { examName, examDate, dailyQuestions: daily }; savePlan(p); setPlan(p); };
  const todayPlan = s.weak.length
    ? [`Weak topic: ${s.weak[0].name} (${s.weak[0].pct}%) — ${Math.ceil(daily / 2)} questions`, `Mixed mock: ${Math.ceil(daily / 2)} questions (OMR mode)`, 'Wrong answers review + error notebook']
    : [`Daily quiz + ${daily} practice questions`, 'ഒരു full mock OMR mode-ൽ', 'Current affairs 15 minutes'];

  return (
    <section className="px-4 space-y-6">
      <div className="flex items-center space-x-4">
        <div className="h-10 w-2 bg-emerald-600 rounded-full" />
        <h3 className="text-3xl font-black tracking-tighter">എന്റെ പുരോഗതി / My Progress</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          ['🔥 Streak', `${s.streak} days`], ['📝 Tests', s.tests], ['❓ Questions', s.questions],
          ['🎯 Accuracy', `${s.accuracy}%`], ['📊 Avg Score', `${s.avgScore}%`], ['🏆 Best', `${s.best}%`],
        ].map(([label, val]) => (
          <div key={label as string} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 text-center shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
            <p className="text-3xl font-black text-indigo-600 mt-1">{val}</p>
          </div>
        ))}
      </div>
      {s.tests === 0 && <p className="font-bold text-slate-500">ആദ്യത്തെ mock test എഴുതൂ — നിങ്ങളുടെ stats, streak, weak topics ഇവിടെ കാണാം. <button className="text-indigo-600 underline" onClick={() => onNavigate('mock_test_home')}>Start Mock Test →</button></p>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 rounded-3xl p-6">
          <h4 className="font-black text-lg mb-3">⚠️ Weak Topics — ശ്രദ്ധിക്കേണ്ടവ</h4>
          {s.weak.length ? s.weak.map(w => (
            <button key={w.name} onClick={() => onStartStudy(w.name)} className="w-full text-left bg-white dark:bg-slate-900 rounded-2xl p-3 mb-2 hover:shadow">
              <span className="font-black">{w.name}</span> <span className="text-rose-600 font-black">{w.pct}%</span>
              <span className="block text-xs font-bold text-slate-400">{w.total} questions attempted — tap to study →</span>
            </button>
          )) : <p className="font-bold text-slate-500 text-sm">കുറച്ച് tests കൂടി എഴുതിയാൽ weak topics കാണിക്കും.</p>}
          {s.strong.length > 0 && <p className="text-sm font-bold mt-3">💪 Strong: {s.strong.map(x => `${x.name} ${x.pct}%`).join(' • ')}</p>}
        </div>

        <div className="bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30 rounded-3xl p-6">
          <h4 className="font-black text-lg mb-3">🗓️ Study Planner & Countdown</h4>
          {left !== null && <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300 mb-2">{plan!.examName}: {left > 0 ? `${left} days left ⏳` : left === 0 ? 'ഇന്ന് പരീക്ഷ! All the best 🎯' : 'Date കഴിഞ്ഞു — പുതിയ date set ചെയ്യൂ'}</p>}
          <input value={examName} onChange={e => setExamName(e.target.value)} placeholder="Exam name (eg: LDC)" className="w-full p-3 rounded-xl border mb-2 font-bold dark:bg-slate-900" />
          <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className="w-full p-3 rounded-xl border mb-2 font-bold dark:bg-slate-900" />
          <label className="text-xs font-black uppercase tracking-widest text-slate-400">Daily questions: {daily}</label>
          <input type="range" min={20} max={200} step={10} value={daily} onChange={e => setDaily(Number(e.target.value))} className="w-full" />
          <button onClick={save} className="w-full bg-indigo-600 text-white font-black py-3 rounded-2xl mt-2">Save Plan</button>
          <div className="mt-4 bg-white dark:bg-slate-900 rounded-2xl p-4">
            <p className="font-black text-sm mb-2">📌 ഇന്നത്തെ പ്ലാൻ / Today's Plan</p>
            <ul className="text-sm font-bold text-slate-600 dark:text-slate-300 space-y-1">{todayPlan.map((t, i) => <li key={i}>✅ {t}</li>)}</ul>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-3xl p-6">
          <h4 className="font-black text-lg mb-3">📝 Normal vs ⭕ OMR — എങ്ങനെ?</h4>
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
            എല്ലാ exam-ഉം തുടങ്ങുമ്പോൾ model തിരഞ്ഞെടുക്കാം. <b>Normal Mode:</b> ഓരോ ചോദ്യവും tap ചെയ്ത് ഉത്തരം — പഠിക്കാനും daily practice-നും നല്ലത്.
            <b> OMR Mode:</b> യഥാർത്ഥ പരീക്ഷ പോലെ OMR sheet-ൽ A–D bubbles നിറയ്ക്കുക — bubbling speed, accuracy, negative marking ശീലം ഉണ്ടാക്കാൻ.
          </p>
          <p className="text-sm font-black mt-3">രണ്ടിലും ഒരേ ചോദ്യങ്ങൾ, ഒരേ സമയം — വ്യത്യാസം ഉത്തരം രേഖപ്പെടുത്തുന്ന രീതിയിൽ മാത്രം.</p>
          <button onClick={() => onNavigate('omr_test')} className="w-full bg-amber-500 text-white font-black py-3 rounded-2xl mt-4">⭕ Try OMR Exam</button>
          <button onClick={() => onNavigate('mock_test_home')} className="w-full bg-white dark:bg-slate-900 font-black py-3 rounded-2xl mt-2 border">📝 Mock Tests</button>
        </div>
      </div>
    </section>
  );
};
export default EffectivenessPanel;
