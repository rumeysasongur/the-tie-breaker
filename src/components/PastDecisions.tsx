import React from 'react';
import { Calendar, CircleDot, ArrowRight, Trash2, HelpCircle } from 'lucide-react';
import { DecisionAnalysis } from '../types';

interface PastDecisionsProps {
  decisions: DecisionAnalysis[];
  onSelect: (decision: DecisionAnalysis) => void;
  onDelete: (id: string) => void;
  activeId?: string;
}

export default function PastDecisions({ decisions, onSelect, onDelete, activeId }: PastDecisionsProps) {
  if (decisions.length === 0) {
    return (
      <div className="text-center py-10 border border-dashed border-slate-200 rounded-3xl bg-slate-50/50 p-6 space-y-3" id="no-past-decisions">
        <CircleDot className="w-8 h-8 text-slate-300 mx-auto" />
        <h4 className="font-display font-semibold text-slate-700 text-sm">Decision Journal is Empty</h4>
        <p className="text-xs text-slate-500 max-w-sm mx-auto font-sans leading-relaxed">
          The analyses you perform will be saved in your offline browser-local journal, letting you review past matrix tallies and emotional weights.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" id="past-decisions-sidebar">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h4 className="font-display font-bold text-slate-800 text-xs uppercase tracking-wider">Your Local Decision History</h4>
        <span className="text-[10px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600">
          {decisions.length} LOGS
        </span>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
        {decisions.map((dec) => {
          const isActive = dec.id === activeId;
          const dateStr = new Date(dec.createdAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          });

          // Compute recommended option name
          const finalRec = dec.options.find(o => o.id === dec.verdict.recommendedOptionId)?.name || 'Recommendation';

          return (
            <div
              key={dec.id}
              className={`p-4 border rounded-2xl transition-all duration-200 relative group flex gap-3 items-start ${
                isActive
                  ? 'bg-indigo-50/40 border-indigo-200 shadow-sm'
                  : 'bg-white hover:border-slate-300 border-slate-100 hover:shadow-xs'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(dec)}
                className="flex-1 text-left cursor-pointer min-w-0 pr-6"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {dateStr}
                </div>
                <h5 className="font-sans font-bold text-xs text-slate-800 line-clamp-2 leading-snug group-hover:text-indigo-600 transition-colors">
                  {dec.title}
                </h5>
                <p className="text-[10px] text-slate-500 font-sans mt-1">
                  Winner: <strong className="text-indigo-600 font-semibold">{finalRec}</strong>
                </p>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(dec.id);
                }}
                className="absolute top-3 right-3 p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all cursor-pointer inline-flex items-center justify-center z-10"
                title="Delete Log"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
