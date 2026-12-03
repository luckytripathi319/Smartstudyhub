import React, { useState, useEffect } from 'react';
import {
  calculatePercentageOf,
  calculateWhatPercent,
  calculatePercentageChange,
  calculateMarksSummary,
  calculateTargetMarks,
  convertUnitValue,
  getUnitsForCategory,
  analyzeTextMetrics,
  SubjectMarkInput,
  UnitCategory,
} from '../utils/calculators';
import { TimetableSlot } from '../types/study';
import {
  Calculator,
  Clock,
  FileText,
  Percent,
  ArrowLeftRight,
  Target,
  Calendar,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
} from 'lucide-react';

interface ToolsViewProps {
  timetableSlots: TimetableSlot[];
  onAddTimetableSlot: (slot: TimetableSlot) => void;
  onDeleteTimetableSlot: (id: string) => void;
  darkMode: boolean;
}

type ToolTab =
  | 'percentage'
  | 'marks'
  | 'target'
  | 'scientific'
  | 'unit'
  | 'timer'
  | 'wordcount'
  | 'timetable';

export const ToolsView: React.FC<ToolsViewProps> = ({
  timetableSlots,
  onAddTimetableSlot,
  onDeleteTimetableSlot,
  darkMode,
}) => {
  const [activeTool, setActiveTool] = useState<ToolTab>('percentage');

  // 1. Percentage Calculator state
  const [pVal1, setPVal1] = useState('25');
  const [pTotal1, setPTotal1] = useState('480');
  const [pPart2, setPPart2] = useState('72');
  const [pWhole2, setPWhole2] = useState('80');
  const [pFrom3, setPFrom3] = useState('60');
  const [pTo3, setPTo3] = useState('75');

  // 2. Marks / Average Calculator state
  const [subjectRows, setSubjectRows] = useState<SubjectMarkInput[]>([
    { subject: 'Mathematics', obtained: 92, maxMarks: 100 },
    { subject: 'Science', obtained: 88, maxMarks: 100 },
    { subject: 'Social Science', obtained: 85, maxMarks: 100 },
    { subject: 'English', obtained: 90, maxMarks: 100 },
    { subject: 'Hindi', obtained: 87, maxMarks: 100 },
  ]);

  // 3. Target Marks Calculator state
  const [currObtained, setCurrObtained] = useState('140');
  const [currMax, setCurrMax] = useState('200');
  const [remMax, setRemMax] = useState('100');
  const [targetPct, setTargetPct] = useState('80');

  // 4. Scientific Calculator state
  const [sciInput, setSciInput] = useState('25');
  const [sciResult, setSciResult] = useState<string>('Result: 25');

  // 5. Unit Converter state
  const [uCategory, setUCategory] = useState<UnitCategory>('Length');
  const [uValue, setUValue] = useState('2.5');
  const [uFrom, setUFrom] = useState('Kilometre');
  const [uTo, setUTo] = useState('Metre');

  // 6. Focus Study Timer state
  const [timerPresetMins, setTimerPresetMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // 7. Word Counter state
  const [essayText, setEssayText] = useState(
    'SmartStudy Hub helps students in Classes 6 to 12 master NCERT concepts through structured notes, worked examples, and practice quizzes.'
  );

  // 8. Timetable Maker state
  const [ttDay, setTtDay] = useState<TimetableSlot['day']>('Monday');
  const [ttStart, setTtStart] = useState('16:00');
  const [ttEnd, setTtEnd] = useState('17:00');
  const [ttSubject, setTtSubject] = useState('Mathematics');
  const [ttGoal, setTtGoal] = useState('Chapter 1 Patterns Practice');

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const resPct1 = calculatePercentageOf(pVal1, pTotal1);
  const resPct2 = calculateWhatPercent(pPart2, pWhole2);
  const resPct3 = calculatePercentageChange(pFrom3, pTo3);
  const marksSummary = calculateMarksSummary(subjectRows);
  const targetResult = calculateTargetMarks(
    currObtained,
    currMax,
    remMax,
    targetPct
  );
  const unitResult = convertUnitValue(uValue, uCategory, uFrom, uTo);
  const textMetrics = analyzeTextMetrics(essayText);

  const handleSciOp = (op: string) => {
    const x = Number(sciInput);
    if (sciInput.trim() === '' || Number.isNaN(x)) {
      setSciResult('Error: Please enter a valid number first.');
      return;
    }
    switch (op) {
      case 'sqrt':
        if (x < 0) setSciResult('Error: Square root of a negative number is not real.');
        else setSciResult(`√(${x}) = ${Number(Math.sqrt(x).toFixed(6))}`);
        break;
      case 'cbrt':
        setSciResult(`∛(${x}) = ${Number(Math.cbrt(x).toFixed(6))}`);
        break;
      case 'sq':
        setSciResult(`${x}² = ${Number((x * x).toFixed(6))}`);
        break;
      case 'cube':
        setSciResult(`${x}³ = ${Number((x * x * x).toFixed(6))}`);
        break;
      case 'inv':
        if (x === 0) setSciResult('Error: Division by zero (1/0 is undefined).');
        else setSciResult(`1 / ${x} = ${Number((1 / x).toFixed(6))}`);
        break;
      case 'sin':
        setSciResult(
          `sin(${x}°) = ${Number(Math.sin((x * Math.PI) / 180).toFixed(6))}`
        );
        break;
      case 'cos':
        setSciResult(
          `cos(${x}°) = ${Number(Math.cos((x * Math.PI) / 180).toFixed(6))}`
        );
        break;
      case 'tan':
        if (Math.abs(x % 180) === 90)
          setSciResult(`tan(${x}°) is undefined.`);
        else
          setSciResult(
            `tan(${x}°) = ${Number(Math.tan((x * Math.PI) / 180).toFixed(6))}`
          );
        break;
      case 'log10':
        if (x <= 0) setSciResult('Error: log₁₀(x) requires x > 0.');
        else setSciResult(`log₁₀(${x}) = ${Number(Math.log10(x).toFixed(6))}`);
        break;
      case 'ln':
        if (x <= 0) setSciResult('Error: ln(x) requires x > 0.');
        else setSciResult(`ln(${x}) = ${Number(Math.log(x).toFixed(6))}`);
        break;
      case 'fact': {
        if (!Number.isInteger(x) || x < 0 || x > 20) {
          setSciResult('Factorial n! requires a whole number between 0 and 20.');
        } else {
          let f = 1;
          for (let i = 2; i <= x; i++) f *= i;
          setSciResult(`${x}! = ${f}`);
        }
        break;
      }
      default:
        break;
    }
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="w-full space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Educational Calculators &amp; Study Utilities
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Verified calculators with step-by-step formulas, input validation, focus timer, word counter, and timetable maker.
        </p>
      </div>

      {/* Tool Selector Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(
          [
            { id: 'percentage', label: 'Percentage Calculator', icon: Percent },
            { id: 'marks', label: 'Marks & Average Calculator', icon: Calculator },
            { id: 'target', label: 'Target Marks Calculator', icon: Target },
            { id: 'scientific', label: 'Scientific Calculator', icon: Calculator },
            { id: 'unit', label: 'Unit Converter', icon: ArrowLeftRight },
            { id: 'timer', label: 'Focus Study Timer', icon: Clock },
            { id: 'wordcount', label: 'Word & Essay Counter', icon: FileText },
            { id: 'timetable', label: 'Timetable Maker', icon: Calendar },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer ${
                activeTool === t.id
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-sm ring-2 ring-indigo-500/20'
                  : darkMode
                  ? 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                  : 'bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-100/80 shadow-xs'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. PERCENTAGE CALCULATOR */}
      {activeTool === 'percentage' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Mode A */}
          <div
            className={`rounded-xl border p-5 ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <h2 className="text-base font-bold mb-3">1. What is X% of Y?</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Percentage (X%)</label>
                <input
                  type="number"
                  value={pVal1}
                  onChange={(e) => setPVal1(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Total Value (Y)</label>
                <input
                  type="number"
                  value={pTotal1}
                  onChange={(e) => setPTotal1(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                {resPct1.ok ? (
                  <>
                    <div className="text-xl font-bold font-mono-tabular text-teal-700 dark:text-teal-400">
                      Result = {resPct1.data?.result}
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-500 mt-1">
                      Formula: {resPct1.data?.formula}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-rose-600">{resPct1.error}</div>
                )}
              </div>
            </div>
          </div>

          {/* Mode B */}
          <div
            className={`rounded-xl border p-5 ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <h2 className="text-base font-bold mb-3">2. X is what % of Y? (Exam Score %)</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Obtained Marks / Part (X)</label>
                <input
                  type="number"
                  value={pPart2}
                  onChange={(e) => setPPart2(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Maximum Marks / Whole (Y)</label>
                <input
                  type="number"
                  value={pWhole2}
                  onChange={(e) => setPWhole2(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                {resPct2.ok ? (
                  <>
                    <div className="text-xl font-bold font-mono-tabular text-teal-700 dark:text-teal-400">
                      Percentage = {resPct2.data?.percentage}%
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-500 mt-1">
                      Formula: {resPct2.data?.formula}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-rose-600">{resPct2.error}</div>
                )}
              </div>
            </div>
          </div>

          {/* Mode C */}
          <div
            className={`rounded-xl border p-5 ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <h2 className="text-base font-bold mb-3">3. Percentage Increase / Decrease</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Initial Value</label>
                <input
                  type="number"
                  value={pFrom3}
                  onChange={(e) => setPFrom3(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Final Value</label>
                <input
                  type="number"
                  value={pTo3}
                  onChange={(e) => setPTo3(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                    darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                {resPct3.ok ? (
                  <>
                    <div className="text-xl font-bold font-mono-tabular text-teal-700 dark:text-teal-400">
                      {resPct3.data?.direction}: {resPct3.data?.changePercent}%
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-500 mt-1">
                      Formula: {resPct3.data?.formula}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-rose-600">{resPct3.error}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MARKS & AVERAGE CALCULATOR */}
      {activeTool === 'marks' && (
        <div
          className={`rounded-xl border p-6 ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold">
              CBSE Report Card Marks, Percentage &amp; Average Calculator
            </h2>
            <button
              type="button"
              onClick={() =>
                setSubjectRows((prev) => [
                  ...prev,
                  { subject: `Subject ${prev.length + 1}`, obtained: 80, maxMarks: 100 },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Add Subject Row
            </button>
          </div>

          <div className="space-y-2.5 mb-6">
            {subjectRows.map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-5">
                  <input
                    type="text"
                    aria-label={`Subject ${idx + 1} name`}
                    value={row.subject}
                    onChange={(e) => {
                      const copy = [...subjectRows];
                      copy[idx] = { ...copy[idx], subject: e.target.value };
                      setSubjectRows(copy);
                    }}
                    className={`w-full px-3 py-1.5 rounded-lg border text-sm ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="number"
                    aria-label={`Obtained marks for ${row.subject}`}
                    value={row.obtained}
                    onChange={(e) => {
                      const copy = [...subjectRows];
                      copy[idx] = { ...copy[idx], obtained: Number(e.target.value) };
                      setSubjectRows(copy);
                    }}
                    className={`w-full px-3 py-1.5 rounded-lg border text-sm font-mono-tabular ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="number"
                    aria-label={`Max marks for ${row.subject}`}
                    value={row.maxMarks}
                    onChange={(e) => {
                      const copy = [...subjectRows];
                      copy[idx] = { ...copy[idx], maxMarks: Number(e.target.value) };
                      setSubjectRows(copy);
                    }}
                    className={`w-full px-3 py-1.5 rounded-lg border text-sm font-mono-tabular ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div className="col-span-1 text-right">
                  {subjectRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSubjectRows((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove ${row.subject}`}
                      className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {marksSummary.ok && marksSummary.data ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs text-slate-500">Total Marks</div>
                <div className="text-xl font-bold font-mono-tabular">
                  {marksSummary.data.totalObtained} / {marksSummary.data.totalMax}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Overall Percentage</div>
                <div className="text-xl font-bold font-mono-tabular text-teal-700 dark:text-teal-400">
                  {marksSummary.data.overallPercentage}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Average Marks / Subject</div>
                <div className="text-xl font-bold font-mono-tabular">
                  {marksSummary.data.averageObtained}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Indicative Grade Band</div>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {marksSummary.data.gradeBand}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-rose-500/10 text-xs text-rose-600">
              {marksSummary.error}
            </div>
          )}
        </div>
      )}

      {/* 3. TARGET MARKS CALCULATOR */}
      {activeTool === 'target' && (
        <div
          className={`rounded-xl border p-6 max-w-2xl ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h2 className="text-lg font-bold mb-1">Target Marks Calculator</h2>
          <p className="text-xs text-slate-500 mb-4">
            Find out exactly how many marks you need in your remaining exams to achieve your target overall percentage.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Marks Obtained So Far
              </label>
              <input
                type="number"
                value={currObtained}
                onChange={(e) => setCurrObtained(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Maximum Marks of Completed Exams
              </label>
              <input
                type="number"
                value={currMax}
                onChange={(e) => setCurrMax(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Maximum Marks of Remaining Exams
              </label>
              <input
                type="number"
                value={remMax}
                onChange={(e) => setRemMax(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Target Overall Percentage (%)
              </label>
              <input
                type="number"
                value={targetPct}
                onChange={(e) => setTargetPct(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
          </div>

          {targetResult.ok && targetResult.data ? (
            <div
              className={`rounded-xl border p-4 ${
                targetResult.data.achievable
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-amber-500/40 bg-amber-500/10'
              }`}
            >
              <div className="font-bold text-base mb-1">
                {targetResult.data.message}
              </div>
              <div className="text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
                Formula: {targetResult.data.formulaUsed}
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-rose-500/10 text-xs text-rose-600">
              {targetResult.error}
            </div>
          )}
        </div>
      )}

      {/* 4. SCIENTIFIC CALCULATOR */}
      {activeTool === 'scientific' && (
        <div
          className={`rounded-xl border p-6 max-w-xl ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h2 className="text-lg font-bold mb-1">Basic Scientific Calculator</h2>
          <p className="text-xs text-slate-500 mb-4">
            Powers, roots, reciprocals, factorials, logarithms, and degree trigonometric functions.
          </p>

          <div className="mb-4">
            <label className="block text-xs font-semibold mb-1">
              Input Number x (Angles in Degrees for sin/cos/tan)
            </label>
            <input
              type="number"
              value={sciInput}
              onChange={(e) => setSciInput(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-lg border text-lg font-mono-tabular ${
                darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
              }`}
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-4">
            {[
              { id: 'sq', label: 'x² (Square)' },
              { id: 'cube', label: 'x³ (Cube)' },
              { id: 'sqrt', label: '√x (Sq Root)' },
              { id: 'cbrt', label: '∛x (Cube Root)' },
              { id: 'inv', label: '1/x (Reciprocal)' },
              { id: 'fact', label: 'n! (Factorial)' },
              { id: 'sin', label: 'sin(x°)' },
              { id: 'cos', label: 'cos(x°)' },
              { id: 'tan', label: 'tan(x°)' },
              { id: 'log10', label: 'log₁₀(x)' },
              { id: 'ln', label: 'ln(x)' },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleSciOp(btn.id)}
                className={`px-3 py-2 rounded-lg text-xs font-mono-tabular font-semibold border transition-colors ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 hover:bg-teal-700 hover:text-white'
                    : 'bg-slate-100 border-slate-200 hover:bg-teal-700 hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/30 font-mono-tabular font-bold text-base text-teal-800 dark:text-teal-300">
            {sciResult}
          </div>
        </div>
      )}

      {/* 5. UNIT CONVERTER */}
      {activeTool === 'unit' && (
        <div
          className={`rounded-xl border p-6 max-w-2xl ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h2 className="text-lg font-bold mb-4">Science &amp; Maths Unit Converter</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {(['Length', 'Mass', 'Temperature', 'Time', 'Area'] as UnitCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setUCategory(cat);
                    const units = getUnitsForCategory(cat);
                    setUFrom(units[0]);
                    setUTo(units[1] || units[0]);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    uCategory === cat
                      ? 'bg-teal-700 text-white'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Value</label>
              <input
                type="number"
                value={uValue}
                onChange={(e) => setUValue(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-tabular ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">From Unit</label>
              <select
                value={uFrom}
                onChange={(e) => setUFrom(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              >
                {getUnitsForCategory(uCategory).map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">To Unit</label>
              <select
                value={uTo}
                onChange={(e) => setUTo(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              >
                {getUnitsForCategory(uCategory).map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {unitResult.ok && unitResult.data ? (
            <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/30">
              <div className="text-xl font-bold font-mono-tabular text-teal-800 dark:text-teal-300">
                {unitResult.data.converted} {uTo}
              </div>
              <div className="text-xs font-mono-tabular text-slate-500 mt-1">
                {unitResult.data.explanation}
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-rose-500/10 text-xs text-rose-600">
              {unitResult.error}
            </div>
          )}
        </div>
      )}

      {/* 6. FOCUS STUDY TIMER */}
      {activeTool === 'timer' && (
        <div
          className={`rounded-xl border p-8 max-w-md mx-auto text-center ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h2 className="text-lg font-bold mb-2">Pomodoro &amp; Study Focus Timer</h2>
          <div className="flex justify-center gap-2 mb-6">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerPresetMins(m);
                  setSecondsLeft(m * 60);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  timerPresetMins === m
                    ? 'bg-teal-700 text-white'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {m} min
              </button>
            ))}
          </div>

          <div className="text-5xl sm:text-6xl font-bold font-mono-tabular my-6 text-teal-700 dark:text-teal-400">
            {formatTimer(secondsLeft)}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800"
            >
              {timerRunning ? (
                <>
                  <Pause className="w-4 h-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> {secondsLeft < timerPresetMins * 60 ? 'Resume' : 'Start Focus'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(timerPresetMins * 60);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>
      )}

      {/* 7. WORD & CHARACTER COUNTER */}
      {activeTool === 'wordcount' && (
        <div
          className={`rounded-xl border p-6 ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h2 className="text-lg font-bold mb-1">
            English &amp; Hindi Essay Word Counter
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Check word limits for CBSE notice writing (50 words), analytical paragraphs (100–120 words), and essays.
          </p>

          <textarea
            rows={6}
            aria-label="Paste or write text to count words"
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            placeholder="Type or paste your paragraph, notice, letter, or essay here..."
            className={`w-full p-4 rounded-xl border text-sm mb-4 ${
              darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
            }`}
          />

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800">
              <div className="text-xs text-slate-500">Words</div>
              <div className="text-xl font-bold font-mono-tabular text-teal-700 dark:text-teal-400">
                {textMetrics.words}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800">
              <div className="text-xs text-slate-500">Characters</div>
              <div className="text-xl font-bold font-mono-tabular">
                {textMetrics.charactersWithSpaces}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800">
              <div className="text-xs text-slate-500">Chars (no spaces)</div>
              <div className="text-xl font-bold font-mono-tabular">
                {textMetrics.charactersWithoutSpaces}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800">
              <div className="text-xs text-slate-500">Sentences</div>
              <div className="text-xl font-bold font-mono-tabular">
                {textMetrics.sentences}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800">
              <div className="text-xs text-slate-500">Reading Time</div>
              <div className="text-xl font-bold font-mono-tabular">
                ~{textMetrics.readingTimeMinutes} min
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. TIMETABLE MAKER */}
      {activeTool === 'timetable' && (
        <div
          className={`rounded-xl border p-6 ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h2 className="text-lg font-bold mb-4">Weekly Study Timetable Maker</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!ttSubject.trim() || !ttGoal.trim()) return;
              onAddTimetableSlot({
                id: `tt-${Date.now()}`,
                day: ttDay,
                startTime: ttStart,
                endTime: ttEnd,
                subject: ttSubject.trim(),
                topicOrGoal: ttGoal.trim(),
              });
              setTtGoal('');
            }}
            className="grid grid-cols-1 sm:grid-cols-6 gap-3 mb-6 pb-6 border-b border-slate-200 dark:border-slate-800"
          >
            <div>
              <label className="block text-xs font-semibold mb-1">Day</label>
              <select
                value={ttDay}
                onChange={(e) => setTtDay(e.target.value as TimetableSlot['day'])}
                className={`w-full px-2.5 py-2 rounded-lg border text-xs ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              >
                {[
                  'Monday',
                  'Tuesday',
                  'Wednesday',
                  'Thursday',
                  'Friday',
                  'Saturday',
                  'Sunday',
                ].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Start</label>
              <input
                type="time"
                value={ttStart}
                onChange={(e) => setTtStart(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-lg border text-xs font-mono-tabular ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">End</label>
              <input
                type="time"
                value={ttEnd}
                onChange={(e) => setTtEnd(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-lg border text-xs font-mono-tabular ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Subject</label>
              <input
                type="text"
                required
                value={ttSubject}
                onChange={(e) => setTtSubject(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-lg border text-xs ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Focus Goal</label>
              <input
                type="text"
                required
                value={ttGoal}
                onChange={(e) => setTtGoal(e.target.value)}
                placeholder="Chapter / Topic"
                className={`w-full px-2.5 py-2 rounded-lg border text-xs ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800"
              >
                + Add Slot
              </button>
            </div>
          </form>

          {timetableSlots.length === 0 ? (
            <p className="text-sm text-slate-500">
              No timetable slots added yet. Add your study blocks above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-4">Day</th>
                    <th className="py-2 px-4">Time Slot</th>
                    <th className="py-2 px-4">Subject</th>
                    <th className="py-2 px-4">Topic / Goal</th>
                    <th className="py-2 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {timetableSlots.map((slot) => (
                    <tr key={slot.id}>
                      <td className="py-2.5 pr-4 font-semibold">{slot.day}</td>
                      <td className="py-2.5 px-4 font-mono-tabular text-xs">
                        {slot.startTime} – {slot.endTime}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-teal-700 dark:text-teal-400">
                        {slot.subject}
                      </td>
                      <td className="py-2.5 px-4">{slot.topicOrGoal}</td>
                      <td className="py-2.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteTimetableSlot(slot.id)}
                          aria-label={`Remove ${slot.subject} slot on ${slot.day}`}
                          className="text-rose-500 hover:underline text-xs"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
