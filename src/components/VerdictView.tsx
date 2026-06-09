import React, { useState } from 'react';
import { Sparkles, Compass, AlertCircle, ArrowRight, CheckCircle, Info, Heart } from 'lucide-react';
import { Verdict, DecisionOption } from '../types';

interface VerdictViewProps {
  verdict: Verdict;
  options: DecisionOption[];
  onSetGutFeel: (initial: string, final: string) => void;
  initialGutFeel?: string;
  finalGutFeel?: string;
  notes?: string;
  onSetNotes: (notes: string) => void;
}

export default function VerdictView({
  verdict,
  options,
  onSetGutFeel,
  initialGutFeel,
  finalGutFeel,
  notes,
  onSetNotes,
}: VerdictViewProps) {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [gutOptionSel, setGutOptionSel] = useState(finalGutFeel || '');

  const recommendedOption = options.find((o) => o.id === verdict.recommendedOptionId);

  const toggleStep = (step: string) => {
    if (completedSteps.includes(step)) {
      setCompletedSteps(completedSteps.filter((s) => s !== step));
    } else {
      setCompletedSteps([...completedSteps, step]);
    }
  };

  const handleGutChoice = (optId: string) => {
    setGutOptionSel(optId);
    onSetGutFeel(initialGutFeel || '', optId);
  };

  // Determine if there is misalignment between AI recommendation and Gut choice
  const isMisaligned = gutOptionSel && gutOptionSel !== verdict.recommendedOptionId;

  return (
    <div className="space-y-8 animate-fade-in" id="verdict-view-container">
      {/* Prime Highlight Recommendation Banner */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[10px] uppercase tracking-widest rounded-full border border-indigo-400/20">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            AI Synthesized Tie-Breaker Verdict
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 text-xs uppercase font-mono tracking-wider">Recommended Choice:</span>
            <h3 className="font-display font-extrabold text-2xl md:text-3.5xl text-indigo-100">
              {recommendedOption ? recommendedOption.name : "Evaluating Recommendation..."}
            </h3>
            {recommendedOption?.description && (
              <p className="text-sm text-slate-300 leading-relaxed font-sans mt-1">
                {recommendedOption.description}
              </p>
            )}
          </div>

          <p className="text-sm text-indigo-200/90 leading-relaxed font-sans pt-1 border-t border-indigo-500/20">
            &ldquo;{verdict.summary}&rdquo;
          </p>
        </div>

        {/* Confidence Gauge Graphic */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 border-l.5 border-indigo-500/10 text-center space-y-2">
          <div className="relative w-32 h-32 flex items-center justify-center">
            {/* Simple CSS Circular SVG Gauge */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="54"
                className="stroke-slate-800"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="54"
                className="stroke-indigo-500"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray="339.29"
                strokeDashoffset={339.29 - (339.29 * verdict.confidenceScore) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="block font-display font-extrabold text-3xl leading-none">{verdict.confidenceScore}%</span>
              <span className="text-[9px] font-mono tracking-wider font-semibold text-slate-400 uppercase leading-none mt-1 block">CONFIDENCE</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 font-mono max-w-[170px] leading-snug">
            Calculated score-dominance over secondary priorities.
          </p>
        </div>
      </div>

      {/* Rationale and Blindspots Column layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Rationale List */}
        <div className="border border-slate-100 bg-white rounded-3xl p-5 md:p-6 space-y-4">
          <h4 className="font-display font-bold text-slate-800 text-base flex items-center gap-1.5">
            <Compass className="w-5 h-5 text-indigo-600" />
            Core Decision Rationale
          </h4>
          <div className="space-y-3">
            {verdict.rationale.map((r, i) => (
              <div key={i} className="flex gap-3 items-start p-3 bg-slate-50 border border-slate-100/50 rounded-2xl">
                <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 p-1 rounded-lg w-6 h-6 flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <p className="text-xs text-slate-600 leading-relaxed font-sans pt-0.5">{r}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Blindspots Warnings */}
        <div className="border border-rose-50 bg-rose-50/10 rounded-3xl p-5 md:p-6 space-y-4">
          <h4 className="font-display font-bold text-rose-800 text-base flex items-center gap-1.5">
            <AlertCircle className="w-5 h-5 text-rose-600" />
            Cognitive Blindspots & Risks
          </h4>
          <p className="text-xs text-slate-500 leading-normal">
            AI analysis of latent human biases (like status-quo bias or loss aversion) that may affect your decision:
          </p>
          <div className="space-y-3">
            {verdict.blindspots.map((b, i) => (
              <div key={i} className="flex gap-3 items-start p-3 bg-white border border-rose-100 rounded-2xl shadow-xxs">
                <span className="font-mono text-xs font-bold text-rose-600 bg-rose-50 p-1 rounded-lg w-6 h-6 flex items-center justify-center shrink-0">
                  !
                </span>
                <p className="text-xs text-rose-950 leading-relaxed font-sans pt-0.5">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Gut Feel & Integrity Tester */}
      <div className="border border-indigo-100/50 bg-indigo-50/15 rounded-3xl p-5 md:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500 fill-rose-100" />
          <h4 className="font-display font-bold text-slate-800 text-base">Gut-Feel & Emotional Alignment Test</h4>
        </div>
        <p className="text-xs text-slate-600 max-w-xl font-sans">
          The math checks out, but where is your spirit leaning? Force yourself to choose an option below purely based on raw instinct (without thinking about the score metrics):
        </p>

        <div className="flex flex-wrap gap-2.5 max-w-lg">
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => handleGutChoice(opt.id)}
              className={`flex-1 py-2.5 px-3.5 rounded-2xl text-xs font-semibold cursor-pointer border transition-all ${
                gutOptionSel === opt.id
                  ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {opt.name}
            </button>
          ))}
        </div>

        {/* Alignment Advisory Trigger */}
        {isMisaligned ? (
          <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl flex items-start gap-2 max-w-2xl text-xs animate-fade-in text-orange-950">
            <AlertCircle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="block font-bold">⚠️ Cognitive Dissonance Detected!</span>
              <p className="leading-relaxed">
                Your instinct leans toward <strong className="text-orange-950">&ldquo;{options.find((o) => o.id === gutOptionSel)?.name}&rdquo;</strong>, but the metrics-based score highlights <strong className="text-indigo-950">&ldquo;{recommendedOption?.name}&rdquo;</strong>.
                This usually indicates one of two things:
              </p>
              <ul className="list-disc pl-4 space-y-0.5 mt-1">
                <li>Your criteria weights are unaligned with your core inner priorities. You might be under-weighting something you values highly (like peace of mind vs. raw income).</li>
                <li>Or, you are currently experiencing "Status Quo" aversion or confirmation fear. Review and calibrate your matrix weights!</li>
              </ul>
            </div>
          </div>
        ) : gutOptionSel ? (
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-2 max-w-xl text-xs text-emerald-950 animate-fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="block font-bold">🌿 Pure Alignment Reached!</span>
              <p className="leading-relaxed">
                Perfect harmony. Your emotional gut instinct matches the analytical weighted recommendation. You can act on this decision with full resolve!
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Immediate Steps checklist */}
      <div className="border border-slate-100 bg-white rounded-3xl p-5 md:p-6 space-y-4">
        <h4 className="font-display font-bold text-slate-800 text-base">Immediate First Milestones</h4>
        <p className="text-xs text-slate-400 font-sans">
          A decision is only real if it triggers active work. Check off these AI-suggested implementation steps to build instant momentum:
        </p>
        <div className="space-y-2.5">
          {verdict.immediateSteps.map((step, i) => {
            const isCompleted = completedSteps.includes(step);
            return (
              <button
                key={i}
                onClick={() => toggleStep(step)}
                className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 flex items-center justify-between gap-3 text-xs font-sans font-medium cursor-pointer ${
                  isCompleted
                    ? 'bg-slate-50 border-slate-100 opacity-60'
                    : 'bg-white border-slate-200/80 hover:border-indigo-300 hover:shadow-sm text-slate-700'
                }`}
              >
                <span className={isCompleted ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}>
                  {step}
                </span>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                  isCompleted ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-300'
                }`}>
                  {isCompleted && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Private Notes Section */}
      <div className="space-y-2">
        <label htmlFor="notes-area-input" className="block font-display font-semibold text-slate-800 text-sm">
          Decision Log Notes & Refinement Journal
        </label>
        <textarea
          id="notes-area-input"
          placeholder="Jot down reflections as you adjust criteria weights. These are saved locally alongside your decision journal."
          value={notes || ''}
          onChange={(e) => onSetNotes(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 border.5 border-slate-200 focus:border-indigo-500 rounded-2xl font-sans text-xs text-slate-700 placeholder-slate-400 outline-none bg-white transition-all resize-y"
        />
      </div>
    </div>
  );
}
