import React, { useState } from 'react';
import { ToggleLeft, ToggleRight, Check, X, Shield, DollarSign, Clock, ListChecks, HeartPulse, User } from 'lucide-react';
import { ProConItem, DecisionOption } from '../types';

interface ProsConsViewProps {
  options: DecisionOption[];
  items: ProConItem[];
  onChange: (id: string, updatedFields: Partial<ProConItem>) => void;
}

const CATEGORY_ICONS: { [key: string]: React.ReactNode } = {
  Financial: <DollarSign className="w-3.5 h-3.5 text-emerald-600" />,
  Career: <Shield className="w-3.5 h-3.5 text-blue-600" />,
  Time: <Clock className="w-3.5 h-3.5 text-amber-600" />,
  Effort: <Clock className="w-3.5 h-3.5 text-amber-600" />,
  Learning: <ListChecks className="w-3.5 h-3.5 text-indigo-600" />,
  Personal: <User className="w-3.5 h-3.5 text-violet-600" />,
  Health: <HeartPulse className="w-3.5 h-3.5 text-rose-600" />,
  Default: <ListChecks className="w-3.5 h-3.5 text-slate-600" />,
};

export default function ProsConsView({ options, items, onChange }: ProsConsViewProps) {
  const [selectedOptionId, setSelectedOptionId] = useState(options[0]?.id || '');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Filter items for the selected option
  const optionItems = items.filter(item => item.optionId === selectedOptionId);

  // Get categories for filtering
  const categories = ['All', ...Array.from(new Set(optionItems.map(item => item.category)))];

  const filteredItems = categoryFilter === 'All'
    ? optionItems
    : optionItems.filter(item => item.category === categoryFilter);

  const pros = filteredItems.filter(item => item.type === 'pro');
  const cons = filteredItems.filter(item => item.type === 'con');

  // Calculate dynamic simulator values
  const activePros = optionItems.filter(item => item.type === 'pro' && item.isActive);
  const activeCons = optionItems.filter(item => item.type === 'con' && item.isActive);

  const sumPros = activePros.reduce((sum, item) => sum + item.impact, 0);
  const sumCons = activeCons.reduce((sum, item) => sum + item.impact, 0);
  const netScore = sumPros - sumCons;

  const currentOptionName = options.find(o => o.id === selectedOptionId)?.name || 'This Option';

  return (
    <div className="space-y-6 animate-fade-in" id="pros-cons-view">
      {/* Option Select Tabs */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap gap-1 max-w-full option-selector-tabs">
        {options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setSelectedOptionId(opt.id)}
            className={`flex-1 py-3 px-4 rounded-xl font-display font-semibold text-sm transition-all duration-200 cursor-pointer min-w-[140px] ${
              selectedOptionId === opt.id
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
            }`}
          >
            {opt.name}
          </button>
        ))}
      </div>

      {/* Simulator Quick Scorecard */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-5 md:p-6 shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-mono font-bold tracking-wider text-indigo-300 uppercase">Interactive Simulation Sandbox</span>
          <h3 className="font-display font-bold text-xl leading-snug">
            Impact Balancing for: <span className="text-indigo-200">{currentOptionName}</span>
          </h3>
          <p className="text-xs text-slate-300 print-exclude">
            Toggle individual items below or tweak their sliders. See how adding or eliminating key factors shifts the balance score!
          </p>
        </div>

        <div className="flex gap-4 items-center">
          <div className="text-center bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl min-w-[80px]">
            <span className="block text-xs font-mono font-medium text-emerald-400">Pros (+)</span>
            <span className="font-display font-bold text-lg text-emerald-400">+{sumPros}</span>
          </div>
          <div className="text-center bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl min-w-[80px]">
            <span className="block text-xs font-mono font-medium text-rose-400">Cons (-)</span>
            <span className="font-display font-bold text-lg text-rose-400">-{sumCons}</span>
          </div>
          <div className="text-center bg-white/10 border border-white/20 px-6 py-2.5 rounded-2xl min-w-[110px] shadow-inner">
            <span className="block text-xs font-mono font-semibold text-slate-300">Net Balance</span>
            <span className={`font-display font-extrabold text-2xl ${netScore >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {netScore > 0 ? `+${netScore}` : netScore}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 items-center flex-wrap print-exclude" id="pc-categories-filter">
        <span className="text-xs font-mono font-bold text-slate-400 uppercase mr-1">Filter Domain:</span>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
              categoryFilter === cat
                ? 'bg-slate-800 text-white'
                : 'bg-slate-50 border border-slate-100 hover:bg-slate-100 text-slate-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Pros and Cons Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pros Column */}
        <div className="bg-emerald-50/10 border border-emerald-100 rounded-3xl p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-emerald-50 pb-3">
            <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
              <Check className="w-4 h-4" />
            </div>
            <h4 className="font-display font-bold text-slate-800 text-base">Pros & Benefits ({pros.length})</h4>
          </div>

          <div className="space-y-4">
            {pros.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-6 font-sans">No pros found matching filter.</p>
            ) : (
              pros.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 border rounded-2xl transition-all duration-200 ${
                    item.isActive
                      ? 'bg-white border-emerald-200 shadow-sm'
                      : 'bg-slate-50/60 border-slate-100 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-[10px] font-mono font-bold text-emerald-700">
                          PRO
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono text-slate-600">
                          {CATEGORY_ICONS[item.category] || CATEGORY_ICONS.Default}
                          {item.category}
                        </span>
                      </div>
                      <h5 className={`font-sans font-bold text-sm ${item.isActive ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                        {item.title}
                      </h5>
                    </div>

                    <button
                      onClick={() => onChange(item.id, { isActive: !item.isActive })}
                      className="p-1 text-slate-400 hover:text-emerald-600 rounded-lg cursor-pointer print-exclude"
                      title={item.isActive ? "Deactivate in Simulator" : "Activate in Simulator"}
                    >
                      {item.isActive ? (
                        <ToggleRight className="w-7 h-7 text-emerald-500" />
                      ) : (
                        <ToggleLeft className="w-7 h-7 text-slate-300" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 font-sans mb-3">{item.description}</p>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">Weight (1-5):</span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={item.impact}
                      disabled={!item.isActive}
                      onChange={(e) => onChange(item.id, { impact: parseInt(e.target.value) })}
                      className="flex-1 accent-emerald-600 h-1 bg-slate-100 rounded-lg cursor-pointer disabled:opacity-40"
                    />
                    <span className="w-6 font-mono font-bold text-xs text-emerald-600 text-right">{item.impact}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Cons Column */}
        <div className="bg-rose-50/10 border border-rose-100 rounded-3xl p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-rose-50 pb-3">
            <div className="p-1.5 bg-rose-100 text-rose-700 rounded-lg">
              <X className="w-4 h-4" />
            </div>
            <h4 className="font-display font-bold text-slate-800 text-base">Cons & Risks ({cons.length})</h4>
          </div>

          <div className="space-y-4">
            {cons.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-6 font-sans">No cons found matching filter.</p>
            ) : (
              cons.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 border rounded-2xl transition-all duration-200 ${
                    item.isActive
                      ? 'bg-white border-rose-200 shadow-sm'
                      : 'bg-slate-50/60 border-slate-100 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-[10px] font-mono font-bold text-rose-700">
                          CON
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono text-slate-600">
                          {CATEGORY_ICONS[item.category] || CATEGORY_ICONS.Default}
                          {item.category}
                        </span>
                      </div>
                      <h5 className={`font-sans font-bold text-sm ${item.isActive ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                        {item.title}
                      </h5>
                    </div>

                    <button
                      onClick={() => onChange(item.id, { isActive: !item.isActive })}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer print-exclude"
                      title={item.isActive ? "Deactivate in Simulator" : "Activate in Simulator"}
                    >
                      {item.isActive ? (
                        <ToggleRight className="w-7 h-7 text-rose-500" />
                      ) : (
                        <ToggleLeft className="w-7 h-7 text-slate-300" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 font-sans mb-3">{item.description}</p>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">Weight (1-5):</span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={item.impact}
                      disabled={!item.isActive}
                      onChange={(e) => onChange(item.id, { impact: parseInt(e.target.value) })}
                      className="flex-1 accent-rose-600 h-1 bg-slate-100 rounded-lg cursor-pointer disabled:opacity-40"
                    />
                    <span className="w-6 font-mono font-bold text-xs text-rose-600 text-right">{item.impact}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
