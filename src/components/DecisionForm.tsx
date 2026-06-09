import React, { useState } from 'react';
import { Sparkles, Plus, Trash2, ArrowRight, HelpCircle, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DecisionFormProps {
  onSubmit: (title: string, context: string, options: string[]) => void;
  isLoading: boolean;
}

const TEMPLATE_DECISIONS = [
  {
    title: "Should I accept the new job offer in Amsterdam?",
    context: "I love my current teammates in Munich, but this startup offers a 25% salary bump, modern technology workspace, and a relocation allowance. However, finding housing in Amsterdam is famously brutal.",
    options: ["Accept Amsterdam Offer", "Stay in Munich Current Role"]
  },
  {
    title: "Moving codebase to TypeScript or keeping it in JavaScript?",
    context: "Web app is growing rapidly. Developer onboarding is slow due to lack of standard types. But migration would require pausing features for a month.",
    options: ["Full TypeScript Rewrite", "Keep JS and add JSDoc + Strict Tests"]
  },
  {
    title: "Should I buy an Electric Car or rent when needed?",
    context: "Weekly commute is short, but monthly weekend roadtrips are long. Parking space has a free charger, but electric cars suffer faster depreciation.",
    options: ["Buy Electric Hatchback (Tesla Model 3)", "Don't buy any car, use Carsharing/Train"]
  }
];

export default function DecisionForm({ onSubmit, isLoading }: DecisionFormProps) {
  const [title, setTitle] = useState('');
  const [context, setContext] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);

  const handleAddOption = () => {
    if (options.length < 5) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      const updated = [...options];
      updated.splice(index, 1);
      setOptions(updated);
    }
  };

  const handleOptionChange = (idx: number, val: string) => {
    const updated = [...options];
    updated[idx] = val;
    setOptions(updated);
  };

  const loadTemplate = (tpl: typeof TEMPLATE_DECISIONS[0]) => {
    setTitle(tpl.title);
    setContext(tpl.context);
    setOptions([...tpl.options]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const activeOptions = options.map(o => o.trim()).filter(Boolean);
    if (activeOptions.length < 2) {
      alert("Please provide at least two distinct options to compare!");
      return;
    }
    onSubmit(title.trim(), context.trim(), activeOptions);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="decision-form-container">
      {/* Intro section */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl md:leading-tight mt-4">
          Break the Deadlock with <span className="inline-block whitespace-nowrap bg-gradient-to-r from-indigo-600 to-purple-500 bg-clip-text text-transparent font-bold">The Tie Breaker</span>
        </h1>
        <p className="text-slate-500 font-sans text-lg">
          Stuck between two or more choices? Provide your decision goal and let AI construct side-by-side Pros & Cons, SWOT analyses, and active scoring matrices to help you choose objectively.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Side: Inspiration Templates */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-5 border border-slate-100 rounded-3xl bg-slate-50/50 space-y-4">
            <h2 className="font-display font-semibold text-slate-800 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-indigo-500" />
              Need inspiration?
            </h2>
            <p className="text-xs text-slate-500 font-sans">
              Click any blueprint template below to pre-populate the dashboard and discover how the tie-breaking analysis works:
            </p>
            <div className="space-y-3">
              {TEMPLATE_DECISIONS.map((tpl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => loadTemplate(tpl)}
                  className="w-full text-left p-4 border border-slate-100 bg-white hover:border-indigo-200 hover:shadow-sm rounded-2xl transition-all duration-200 cursor-pointer active:scale-98"
                >
                  <span className="block text-xs font-mono font-bold text-indigo-600 mb-1">BLUEPRINT #{i + 1}</span>
                  <p className="font-sans text-sm font-semibold text-slate-800 line-clamp-1">{tpl.title}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 border border-indigo-50 rounded-3xl bg-indigo-50/30 text-indigo-950 space-y-2">
            <h3 className="font-display font-medium text-sm flex items-center gap-1.5 text-indigo-800">
              <Sparkles className="w-4 h-4" /> Why SWOT & Matrix?
            </h3>
            <p className="text-xs font-sans text-slate-600 leading-relaxed">
              Standard lists ignore that some benefits are crucial while others are minor nice-to-haves. This engine scores options using complex multi-criteria weights, resolving bias.
            </p>
          </div>
        </div>

        {/* Right Side: Input Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-9 bg-white border border-slate-100 shadow-xl rounded-3xl p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <label htmlFor="decision-goal-title" className="block font-display font-semibold text-slate-800 text-base">
              1. What is the decision you need to make? <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                id="decision-goal-title"
                type="text"
                required
                placeholder="e.g. Relocate to Madrid vs Berlin office, or Should we rewrite the login microservice?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-13 px-4 py-3 border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 rounded-2xl font-sans text-sm text-slate-800 placeholder-slate-400 outline-none transition-all duration-150 align-middle leading-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="decision-goal-context" className="block font-display font-semibold text-slate-800 text-base">
              2. Add optional background details or constraints
            </label>
            <textarea
              id="decision-goal-context"
              placeholder="Add details about family priorities, budget, career stakes, timeline stress, location considerations, etc. The more context you provide, the more precise the analysis becomes."
              value={context}
              onChange={(e) => setContext(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border.5 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 rounded-2xl font-sans text-sm text-slate-800 placeholder-slate-400 outline-none transition-all duration-150 resize-y leading-relaxed"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block font-display font-semibold text-slate-800 text-base">
                3. Describe the options you are weighing
              </label>
              <button
                type="button"
                onClick={handleAddOption}
                disabled={options.length >= 5}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl cursor-provider disabled:opacity-40 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Option ({options.length}/5)
              </button>
            </div>

            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {options.map((opt, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.15 }}
                    className="flex gap-2 items-center"
                  >
                    <span className="font-mono text-xs font-bold text-slate-400 w-6">
                      #{idx + 1}
                    </span>
                    <input
                      required={idx < 2}
                      type="text"
                      placeholder={idx === 0 ? "Option A (e.g., Accept Amsterdam Offer)" : idx === 1 ? "Option B (e.g., Stay in Munich)" : `Optional Option #${idx + 1}`}
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      className="flex-1 h-12 px-4 py-2 border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 rounded-xl font-sans text-sm text-slate-800 placeholder-slate-400 outline-none transition-all leading-none align-middle"
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(idx)}
                        className="p-2.5 text-slate-400 hover:text-rose-500 bg-slate-50 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={isLoading || !title.trim() || options.filter(o => o.trim()).length < 2}
              className={`w-full md:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-500 text-white font-display font-semibold rounded-2xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-98 transition-all duration-150 cursor-pointer shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Conducting Deep AI Analysis...
                </>
              ) : (
                <>
                  Generate Tie-Breaking Analysis
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
