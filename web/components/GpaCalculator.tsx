"use client";

import { useMemo, useState } from "react";
import { Calculator, RotateCcw, ShieldAlert } from "lucide-react";

const gradePoints: Record<string, number> = { "A+": 5, A: 4, "A-": 3.5, B: 3, C: 2, D: 1, F: 0 };
const grades = Object.keys(gradePoints);

export function GpaCalculator() {
  const [mainGrades, setMainGrades] = useState(Array(6).fill(""));
  const [fourthGrade, setFourthGrade] = useState("");
  const [calculated, setCalculated] = useState(false);
  const valid = useMemo(() => mainGrades.every((grade) => grade in gradePoints), [mainGrades]);
  const result = useMemo(() => {
    if (!valid) return null;
    const points = mainGrades.map((grade) => gradePoints[grade]);
    const bonus = fourthGrade in gradePoints ? Math.max(0, gradePoints[fourthGrade] - 2) : 0;
    return { gpa: Math.min(5, (points.reduce((sum, point) => sum + point, 0) + bonus) / 6), bonus, hasFail: points.includes(0) };
  }, [mainGrades, fourthGrade, valid]);

  function updateMain(index: number, value: string) {
    setMainGrades((current) => current.map((grade, position) => position === index ? value : grade));
    setCalculated(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_.7fr]">
      <div className="glass rounded-3xl p-6 sm:p-7">
        <div className="grid gap-4 sm:grid-cols-2">
          {mainGrades.map((grade, index) => <label key={index} className="text-xs font-semibold text-slate-600">প্রধান বিষয় {index + 1}<select className="field mt-1.5" value={grade} onChange={(event) => updateMain(index, event.target.value)}><option value="">গ্রেড নির্বাচন</option>{grades.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>)}
          <label className="text-xs font-semibold text-slate-600 sm:col-span-2">চতুর্থ বিষয় (ঐচ্ছিক)<select className="field mt-1.5" value={fourthGrade} onChange={(event) => { setFourthGrade(event.target.value); setCalculated(false); }}><option value="">নির্বাচন করবেন না</option>{grades.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><button className="btn-primary" disabled={!valid} onClick={() => setCalculated(true)}><Calculator size={17} />আনুমানিক GPA হিসাব</button><button className="btn-secondary" onClick={() => { setMainGrades(Array(6).fill("")); setFourthGrade(""); setCalculated(false); }}><RotateCcw size={16} />রিসেট</button></div>
        {!valid && <p className="mt-3 text-xs text-slate-500">ছয়টি main subject-এর গ্রেড নির্বাচন করলে হিসাব সক্রিয় হবে।</p>}
        {calculated && result && <div className="mt-6 rounded-2xl bg-slate-900 p-6 text-white"><p className="text-xs text-slate-300">Estimated GPA</p><p className="mt-1 text-5xl font-extrabold">{result.gpa.toFixed(2)}</p><p className="mt-3 text-sm text-slate-300">Fourth-subject bonus: {result.bonus.toFixed(2)}</p>{result.hasFail && <p className="mt-2 text-xs text-amber-300">কমপক্ষে একটি main subject-এ F আছে; official pass/fail rule যাচাই করুন।</p>}</div>}
      </div>
      <aside className="space-y-5">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-900"><ShieldAlert size={23} /><h2 className="mt-4 font-bold">Estimate only</h2><p className="mt-2 text-sm leading-7">চতুর্থ বিষয়ের bonus formula সব বোর্ডে একইভাবে প্রযোজ্য নাও হতে পারে। এটি unverified estimate; মার্কশিট ও বোর্ডের নিয়ম চূড়ান্ত।</p></div>
        <div className="glass rounded-3xl p-6"><h2 className="font-bold text-ink">গ্রেড স্কেল</h2><dl className="mt-4 grid grid-cols-2 gap-3 text-sm">{Object.entries(gradePoints).map(([grade, point]) => <div key={grade} className="flex justify-between rounded-xl bg-slate-50 px-3 py-2"><dt className="font-semibold text-slate-600">{grade}</dt><dd className="text-slate-800">{point.toFixed(2)}</dd></div>)}</dl><a href="https://www.educationboard.gov.bd/computer/grading_system.php" target="_blank" rel="noreferrer" className="mt-5 inline-block text-sm font-semibold text-brand-600 underline">বোর্ডের গ্রেডিং রেফারেন্স</a></div>
      </aside>
    </div>
  );
}
