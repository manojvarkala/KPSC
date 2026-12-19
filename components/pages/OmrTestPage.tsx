import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { QuizQuestion, UserAnswers } from '../../types';
import { getQuestionsForTest } from '../../services/pscDataService';

const NEG = 0.33;
const LETTERS = ['A', 'B', 'C', 'D'];
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export interface OmrPreset { title: string; questions: QuizQuestion[]; durationMinutes?: number; negativeMarking?: number; }
interface OmrProps { onBack: () => void; preset?: OmrPreset; onComplete?: (score: number, total: number, stats: any, questions: QuizQuestion[], answers: UserAnswers) => void; }
const OmrTestPage: React.FC<OmrProps> = ({ onBack, preset, onComplete }) => {
  const neg = preset?.negativeMarking ?? NEG;
  const [count, setCount] = useState(preset?.questions.length ?? 50);
  const [started, setStarted] = useState(!!preset);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>(preset?.questions ?? []);
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(preset ? (preset.durationMinutes ?? Math.round(preset.questions.length * 0.75)) * 60 : 0);
  const [submitted, setSubmitted] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const qRefs = useRef<(HTMLDivElement | null)[]>([]);

  const start = async () => {
    setLoading(true);
    const data = await getQuestionsForTest('mixed', 'mixed', count);
    setQuestions((data as QuizQuestion[]).slice(0, count));
    setAnswers({}); setCurrent(0); setSubmitted(false); setConfirm(false);
    setTimeLeft(Math.round(count * 0.75) * 60); // PSC OMR pace: 100 Q / 75 min
    setLoading(false); setStarted(true);
  };

  const submit = useCallback(() => { setConfirm(false); setSubmitted(true); window.scrollTo({ top: 0 }); }, []);

  useEffect(() => {
    if (!started || submitted || !questions.length) return;
    const t = setInterval(() => setTimeLeft(p => { if (p <= 1) { clearInterval(t); submit(); return 0; } return p - 1; }), 1000);
    return () => clearInterval(t);
  }, [started, submitted, questions.length, submit]);

  const bubble = (qi: number, oi: number) => {
    if (submitted) return;
    setCurrent(qi);
    setAnswers(prev => { const n = { ...prev }; if (n[qi] === oi) delete n[qi]; else n[qi] = oi; return n; });
  };
  const jump = (qi: number) => { setCurrent(qi); qRefs.current[qi]?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const correctIdx = (q: QuizQuestion) => { const c = Number(q.correctAnswerIndex); return (c === 0 ? 1 : c) - 1; };
  let correct = 0, wrong = 0;
  questions.forEach((q, i) => { if (answers[i] !== undefined) answers[i] === correctIdx(q) ? correct++ : wrong++; });
  const score = parseFloat((correct - wrong * neg).toFixed(2));
  const attempted = Object.keys(answers).length;

  if (!started) return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border p-8 space-y-5">
      <h1 className="text-3xl font-black">⭕ OMR-Style Exam Practice</h1>
      <p className="font-bold text-slate-600 dark:text-slate-300">OMR ഷീറ്റ് പരിശീലനം — യഥാർത്ഥ PSC പരീക്ഷ പോലെ A–D ബബിളുകൾ നിറച്ച് പരിശീലിക്കൂ.</p>
      <ul className="space-y-2 font-semibold text-sm">
        <li>• ഓരോ ശരി ഉത്തരത്തിനും +1 മാർക്ക്, തെറ്റിന് −{neg} (negative marking — notification-ൽ exact rule പരിശോധിക്കുക)</li>
        <li>• സമയം: 100 ചോദ്യത്തിന് 75 മിനിറ്റ് എന്ന PSC വേഗത</li>
        <li>• ബബിൾ വീണ്ടും അമർത്തിയാൽ ഉത്തരം മായ്ക്കാം; ഒഴിവാക്കിയ ചോദ്യത്തിന് മാർക്ക് കുറയില്ല</li>
      </ul>
      <div className="flex gap-3">{[20, 50, 100].map(n => (
        <button key={n} onClick={() => setCount(n)} className={`flex-1 py-3 rounded-xl font-black border-2 ${count === n ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200'}`}>{n} Q</button>))}
      </div>
      <button onClick={start} disabled={loading} className="w-full bg-amber-500 text-white font-black py-4 rounded-xl disabled:opacity-50">{loading ? 'Loading…' : '▶ Start OMR Exam'}</button>
      <button onClick={onBack} className="w-full font-black py-2 text-slate-500">← Back</button>
    </div>
  );

  if (!questions.length) return <div className="text-center p-20 font-black">No questions found. <button className="underline" onClick={onBack}>Back</button></div>;

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-20 bg-[#0a1a2f] text-white rounded-2xl px-5 py-3 flex flex-wrap gap-3 items-center justify-between shadow-lg">
        <span className="font-black">⭕ {preset?.title || 'OMR Exam'} • {attempted}/{questions.length} bubbled</span>
        <span className={`font-black text-xl ${timeLeft < 300 && !submitted ? 'text-red-400' : 'text-amber-400'}`}>⏱ {fmt(timeLeft)}</span>
        {!submitted
          ? <button onClick={() => setConfirm(true)} className="bg-amber-500 font-black px-5 py-2 rounded-xl">Submit</button>
          : <button onClick={onBack} className="bg-teal-600 font-black px-5 py-2 rounded-xl">← Dashboard</button>}
      </div>
      <p className="text-sm font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2">Negative marking: തെറ്റായ ഉത്തരത്തിന് −{neg} മാർക്ക്. ഉറപ്പില്ലെങ്കിൽ ഒഴിവാക്കുന്നതാണ് നല്ലത്.</p>
      {submitted && (
        <div className="bg-white dark:bg-slate-900 border rounded-3xl p-6 text-center space-y-2">
          <p className="text-4xl font-black">{score} / {questions.length}</p>
          <p className="font-bold">✅ Correct {correct} • ❌ Wrong {wrong} • ⏭ Skipped {questions.length - correct - wrong}</p>
          {onComplete
            ? <button onClick={() => onComplete(score, questions.length, { correct, wrong, skipped: questions.length - correct - wrong }, questions, answers)} className="bg-indigo-600 text-white font-black px-6 py-3 rounded-xl">View Result →</button>
            : <button onClick={() => setStarted(false)} className="bg-indigo-600 text-white font-black px-6 py-3 rounded-xl">New OMR Exam</button>}
        </div>
      )}
      {confirm && (
        <div className="fixed inset-0 z-30 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
            <p className="font-black text-lg">Submit OMR sheet?</p>
            <p className="font-semibold text-sm">{attempted}/{questions.length} answered, {questions.length - attempted} blank.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirm(false)} className="flex-1 py-3 rounded-xl font-black border-2">Continue</button>
              <button onClick={submit} className="flex-1 py-3 rounded-xl font-black bg-amber-500 text-white">Submit</button>
            </div>
          </div>
        </div>
      )}
      <div className="grid lg:grid-cols-5 gap-4 items-start">
        <div className="lg:col-span-3 space-y-4">
          {questions.map((q, qi) => (
            <div key={qi} ref={el => { qRefs.current[qi] = el; }} className={`bg-white dark:bg-slate-900 border-2 rounded-2xl p-5 ${current === qi ? 'border-indigo-500' : 'border-slate-200 dark:border-slate-700'}`}>
              <p className="font-black mb-3">{qi + 1}. {q.question}</p>
              <div className="space-y-2">{q.options.slice(0, 4).map((opt, oi) => {
                const sel = answers[qi] === oi, isCorr = submitted && correctIdx(q) === oi;
                return (
                  <button key={oi} onClick={() => bubble(qi, oi)} className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-xl border font-semibold ${isCorr ? 'bg-green-50 border-green-500' : sel && submitted ? 'bg-red-50 border-red-400' : sel ? 'bg-indigo-50 border-indigo-500' : 'border-slate-200'}`}>
                    <span className={`w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center font-black ${sel ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-400'}`}>{LETTERS[oi]}</span>{opt}
                  </button>);
              })}</div>
              {submitted && q.explanation && <p className="mt-3 text-sm font-semibold text-slate-600">💡 {q.explanation}</p>}
            </div>
          ))}
        </div>
        <aside className="lg:col-span-2 lg:sticky lg:top-24 bg-[#fffdf5] dark:bg-slate-900 border-2 border-slate-300 rounded-2xl p-4 shadow">
          <p className="font-black text-center tracking-widest border-b-2 border-dashed pb-2 mb-3">OMR ANSWER SHEET</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 max-h-[70vh] overflow-y-auto pr-1">
            {questions.map((q, qi) => (
              <div key={qi} className="flex items-center gap-1.5">
                <button onClick={() => jump(qi)} className="w-7 text-right font-black text-sm">{qi + 1}</button>
                {LETTERS.map((L, oi) => {
                  const sel = answers[qi] === oi;
                  const cls = submitted && correctIdx(q) === oi ? 'bg-green-600 text-white border-green-600'
                    : sel && submitted ? 'bg-red-500 text-white border-red-500'
                    : sel ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-400 text-slate-500 hover:border-slate-900';
                  return <button key={L} aria-label={`Q${qi + 1} ${L}`} onClick={() => bubble(qi, oi)} className={`w-7 h-7 rounded-full border-2 text-xs font-black ${cls}`}>{L}</button>;
                })}
              </div>
            ))}
          </div>
          <p className="text-xs font-bold text-slate-500 mt-3 border-t-2 border-dashed pt-2">ബബിൾ പൂർണ്ണമായി നിറയ്ക്കുക. ഒന്നിൽ കൂടുതൽ ബബിൾ നിറച്ചാൽ ഉത്തരം അസാധുവാകും.</p>
        </aside>
      </div>
    </div>
  );
};
export default OmrTestPage;
