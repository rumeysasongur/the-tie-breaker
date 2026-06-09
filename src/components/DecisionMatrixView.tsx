import React, { useState } from 'react';
import { Plus, Trash2, HelpCircle, AlertCircle, Info, Sliders, CheckCircle2 } from 'lucide-react';
import { MatrixCriterion, MatrixScore, DecisionOption } from '../types';

interface DecisionMatrixViewProps {
  options: DecisionOption[];
  criteria: MatrixCriterion[];
  scores: MatrixScore[];
  onCriterionChange: (id: string, weight: number) => void;
  onScoreChange: (optionId: string, criterionId: string, score: number) => void;
  onAddCriterion: (name: string, weight: number) => void;
  onRemoveCriterion: (id: string) => void;
}

export default function DecisionMatrixView({
  options,
  criteria,
  scores,
  onCriterionChange,
  onScoreChange,
  onAddCriterion,
  onRemoveCriterion,
}: DecisionMatrixViewProps) {
  const [newCritName, setNewCritName] = useState('');
  const [newCritWeight, setNewCritWeight] = useState(3);
  const [hoveredScore, setHoveredScore] = useState<string | null>(null);

  const calculateOptionTotal = (optionId: string) => {
    let total = 0;
    criteria.forEach((crit) => {
      const scoreObj = scores.find((s) => s.optionId === optionId && s.criterionId === crit.id);
      const score = scoreObj ? scoreObj.score : 0;
      total += crit.weight * score;
    });
    return total;
  };

  const calculateMaxPossible = () => {
    return criteria.reduce((sum, crit) => sum + crit.weight * 10, 0);
  };

  const handleCreateCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCritName.trim()) return;
    onAddCriterion(newCritName.trim(), newCritWeight);
    setNewCritName('');
    setNewCritWeight(3);
  };

  const maxPossible = calculateMaxPossible();

  // Find the winning options
  const totals = options.map((opt) => ({
    id: opt.id,
    name: opt.name,
    total: calculateOptionTotal(opt.id),
  }));

  const maxTotal = Math.max(...totals.map((t) => t.total), 1);
  const winners = totals.filter((t) => t.total === maxTotal && t.total > 0).map((t) => t.id);

  return (
    <div className="space-y-6 animate-fade-in" id="decision-matrix-view">
      <div className="text-center max-w-xl mx-auto space-y-1">
        <h3 className="font-display font-bold text-slate-800 text-lg">Weighted Multi-Criteria Decision Grid</h3>
        <p className="text-xs text-slate-500 font-sans print-exclude">
          Decisions are rarely black-and-white. Assign weights reflecting what is truly important to you (1 = irrelevant, 5 = vital) and score each option. The matrix will compute a mathematical winner!
        </p>
      </div>

      {/* Dynamic Results Card */}
      <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center shadow-xs">
        <div className="space-y-2">
          <h4 className="font-display font-bold text-slate-800 text-sm flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-indigo-600" />
            Live Mathematical Standing
          </h4>
          <p className="text-xs text-slate-500 font-sans leading-relaxed print-exclude">
            The weighted scorecard multiplies criterion significance by satisfaction scores. The scores update as you adjust sliders.
          </p>
        </div>

        <div className="space-y-3">
          {totals.map((t) => {
            const pct = maxPossible > 0 ? Math.round((t.total / maxPossible) * 100) : 0;
            const isWinner = winners.includes(t.id);
            return (
              <div key={t.id} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5 truncate">
                    {t.name}
                    {isWinner && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 fill-emerald-50 shrink-0" />}
                  </span>
                  <span className="font-mono">{t.total} / {maxPossible} pts ({pct}%)</span>
                </div>
                <div className="w-full bg-slate-200/60 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${isWinner ? 'bg-indigo-600' : 'bg-slate-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Matrix Table Responsive Wrapper */}
      <div className="overflow-x-auto border border-slate-100 rounded-3xl" id="matrix-scroll-context">
        <table className="w-full min-w-[700px] border-collapse bg-white text-left text-sm text-slate-600">
          <thead>
            <tr className="bg-slate-50 text-xs font-mono font-bold tracking-wider text-slate-500 border-b border-slate-100">
              <th className="px-5 py-4 w-[240px]">Evaluation Criterion</th>
              <th className="px-5 py-4 w-[140px]">Importance (1-5)</th>
              {options.map((opt) => (
                <th key={opt.id} className="px-5 py-4">
                  <p className="font-display font-bold text-slate-800">{opt.name}</p>
                  <span className="text-[10px] text-slate-400 font-sans font-normal truncate max-w-[120px] block">{opt.description}</span>
                </th>
              ))}
              <th className="px-3 py-4 w-[60px] text-center print-exclude">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {criteria.map((crit) => (
              <tr key={crit.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-5 py-4 font-sans font-medium text-slate-800">
                  {crit.name}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={crit.weight}
                      onChange={(e) => onCriterionChange(crit.id, parseInt(e.target.value))}
                      className="w-16 accent-indigo-600 h-1 bg-slate-100 rounded-lg cursor-pointer"
                    />
                    <span className="font-mono font-bold text-xs text-indigo-600 w-4 text-center">{crit.weight}</span>
                  </div>
                </td>
                {options.map((opt) => {
                  const scoreObj = scores.find((s) => s.optionId === opt.id && s.criterionId === crit.id);
                  const score = scoreObj ? scoreObj.score : 5;
                  const reasoning = scoreObj ? scoreObj.reasoning : "Self-added evaluation criterion dimension.";
                  const hoveredId = `${opt.id}-${crit.id}`;

                  return (
                    <td key={opt.id} className="px-5 py-4">
                      <div
                        className="space-y-1 relative"
                        onMouseEnter={() => setHoveredScore(hoveredId)}
                        onMouseLeave={() => setHoveredScore(null)}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={score}
                            onChange={(e) => onScoreChange(opt.id, crit.id, parseInt(e.target.value))}
                            className="flex-1 accent-indigo-600 h-1 bg-slate-100 rounded-lg cursor-pointer"
                          />
                          <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 w-8 text-center py-0.5 rounded">
                            {score}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Info className="w-3 h-3 text-slate-300 shrink-0" />
                          <p className="text-[10px] text-slate-400 font-sans line-clamp-1 select-none" title={reasoning}>
                            {reasoning}
                          </p>
                        </div>

                        {/* Explanation Hover Tooltip Popup */}
                        {hoveredScore === hoveredId && (
                          <div className="absolute z-20 left-0 top-full mt-2 w-64 bg-slate-900 text-white rounded-2xl p-3 text-xs font-sans shadow-xl border border-slate-700 leading-normal animate-fade-in">
                            <span className="block font-bold text-indigo-400 mb-1">Score: {score}/10 Reasoning</span>
                            {reasoning}
                          </div>
                        )}
                      </div>
                    </td>
                  );
                })}
                <td className="px-3 py-4 text-center print-exclude">
                  <button
                    onClick={() => onRemoveCriterion(crit.id)}
                    className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                    title="Remove Criterion"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Custom Criterion Row Form */}
      <form onSubmit={handleCreateCriterion} className="p-4 border border-indigo-50 bg-indigo-50/20 rounded-2xl flex flex-col sm:flex-row items-end gap-3 max-w-xl">
        <div className="flex-1 space-y-1.5 w-full">
          <label htmlFor="new-criterion-input" className="block text-xs font-mono font-bold text-slate-500 uppercase">
            Add Your Own Goal Dimension:
          </label>
          <input
            id="new-criterion-input"
            type="text"
            required
            placeholder="e.g. Relocation Fatigue, Commute Stress, Tech excitement"
            value={newCritName}
            onChange={(e) => setNewCritName(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 focus:border-indigo-500 rounded-xl font-sans text-sm text-slate-800 outline-none bg-white transition-all"
          />
        </div>
        <div className="space-y-1.5 w-[140px] sm:w-[140px] shrink-0">
          <label className="block text-xs font-mono font-bold text-slate-500 uppercase">Weight (1-5):</label>
          <div className="flex items-center gap-2 h-[38px] px-3 border border-slate-200 rounded-xl bg-white">
            <input
              type="range"
              min="1"
              max="5"
              value={newCritWeight}
              onChange={(e) => setNewCritWeight(parseInt(e.target.value))}
              className="w-16 accent-indigo-600 h-1 bg-slate-100 rounded-lg cursor-pointer"
            />
            <span className="font-mono font-bold text-xs text-indigo-600 w-4 text-center">{newCritWeight}</span>
          </div>
        </div>
        <button
          type="submit"
          className="px-4 h-[38px] bg-indigo-600 hover:bg-indigo-700 text-white font-display font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer shadow-sm select-none shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Dimension
        </button>
      </form>
    </div>
  );
}
