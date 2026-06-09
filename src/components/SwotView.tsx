import React, { useState } from 'react';
import { Sparkles, ArrowUpRight, ShieldAlert, Zap, AlertTriangle, Lightbulb } from 'lucide-react';
import { SwotItem, DecisionOption } from '../types';

interface SwotViewProps {
  options: DecisionOption[];
  swotItems: { [optionId: string]: SwotItem[] };
}

export default function SwotView({ options, swotItems }: SwotViewProps) {
  const [selectedOptionId, setSelectedOptionId] = useState(options[0]?.id || '');
  const [activeItem, setActiveItem] = useState<SwotItem | null>(null);

  const items = swotItems[selectedOptionId] || [];

  const strengths = items.filter(i => i.category === 'strength');
  const weaknesses = items.filter(i => i.category === 'weakness');
  const opportunities = items.filter(i => i.category === 'opportunity');
  const threats = items.filter(i => i.category === 'threat');

  const currentOptionName = options.find(o => o.id === selectedOptionId)?.name || 'This Option';

  return (
    <div className="space-y-6 animate-fade-in" id="swot-view-container">
      {/* Option Select Tabs */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap gap-1 max-w-full option-selector-tabs">
        {options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => {
              setSelectedOptionId(opt.id);
              setActiveItem(null); // Reset active detail
            }}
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

      <div className="text-center max-w-xl mx-auto space-y-1">
        <h3 className="font-display font-bold text-slate-800 text-lg">
          Strategic SWOT Dashboard: <span className="text-indigo-600">{currentOptionName}</span>
        </h3>
        <p className="text-xs text-slate-500 font-sans print-exclude">
          Analyze internal capability and external ecosystem forces. Click on any item to view AI-formulated defensive actions and maximization plans!
        </p>
      </div>

      {/* SWOT Quadrant Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Quadrant Columns */}
        <div className="space-y-6">
          {/* Strengths - Emerald */}
          <div className="bg-emerald-50/20 border border-emerald-100 rounded-3xl p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5">
              <span className="flex items-center gap-1.5 text-emerald-800 font-display font-bold text-sm uppercase tracking-wider">
                <Zap className="w-4 h-4 text-emerald-600 fill-emerald-500" />
                Strengths (Internal)
              </span>
              <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">CAPABILITY</span>
            </div>
            <div className="space-y-2">
              {strengths.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center font-sans">No strengths identified.</p>
              ) : (
                strengths.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveItem(item)}
                    className={`w-full text-left p-3.5 border rounded-2xl transition-all font-sans text-sm flex justify-between items-start gap-2 cursor-pointer ${
                      activeItem?.id === item.id
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                        : 'bg-white hover:border-emerald-200 border-slate-100 hover:shadow-sm text-slate-800'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs font-sans tracking-tight">{item.title}</h4>
                      <p className={`text-[11px] mt-1 line-clamp-2 ${activeItem?.id === item.id ? 'text-emerald-100' : 'text-slate-500'}`}>
                        {item.description}
                      </p>
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md self-start shrink-0 ${
                      activeItem?.id === item.id ? 'bg-emerald-700 text-emerald-100' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      W:{item.impactScore}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Weaknesses - Amber */}
          <div className="bg-amber-50/20 border border-amber-100 rounded-3xl p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-amber-100 pb-2.5">
              <span className="flex items-center gap-1.5 text-amber-800 font-display font-bold text-sm uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-amber-600 fill-amber-300" />
                Weaknesses (Internal)
              </span>
              <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">LIMITATIONS</span>
            </div>
            <div className="space-y-2">
              {weaknesses.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center font-sans">No weaknesses identified.</p>
              ) : (
                weaknesses.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveItem(item)}
                    className={`w-full text-left p-3.5 border rounded-2xl transition-all font-sans text-sm flex justify-between items-start gap-2 cursor-pointer ${
                      activeItem?.id === item.id
                        ? 'bg-amber-600 border-amber-600 text-white shadow-md'
                        : 'bg-white hover:border-amber-200 border-slate-100 hover:shadow-sm text-slate-800'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs font-sans tracking-tight">{item.title}</h4>
                      <p className={`text-[11px] mt-1 line-clamp-2 ${activeItem?.id === item.id ? 'text-amber-100' : 'text-slate-500'}`}>
                        {item.description}
                      </p>
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md self-start shrink-0 ${
                      activeItem?.id === item.id ? 'bg-amber-700 text-amber-100' : 'bg-amber-50 text-amber-700'
                    }`}>
                      W:{item.impactScore}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Opportunities - Indigo */}
          <div className="bg-indigo-50/20 border border-indigo-100 rounded-3xl p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-indigo-100 pb-2.5">
              <span className="flex items-center gap-1.5 text-indigo-800 font-display font-bold text-sm uppercase tracking-wider">
                <ArrowUpRight className="w-4 h-4 text-indigo-600" />
                Opportunities (External)
              </span>
              <span className="text-[10px] font-mono font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-md">POTENTIAL</span>
            </div>
            <div className="space-y-2">
              {opportunities.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center font-sans">No opportunities identified.</p>
              ) : (
                opportunities.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveItem(item)}
                    className={`w-full text-left p-3.5 border rounded-2xl transition-all font-sans text-sm flex justify-between items-start gap-2 cursor-pointer ${
                      activeItem?.id === item.id
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                        : 'bg-white hover:border-indigo-200 border-slate-100 hover:shadow-sm text-slate-800'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs font-sans tracking-tight">{item.title}</h4>
                      <p className={`text-[11px] mt-1 line-clamp-2 ${activeItem?.id === item.id ? 'text-indigo-100' : 'text-slate-500'}`}>
                        {item.description}
                      </p>
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md self-start shrink-0 ${
                      activeItem?.id === item.id ? 'bg-indigo-700 text-indigo-100' : 'bg-indigo-50 text-indigo-700'
                    }`}>
                      W:{item.impactScore}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Threats - Rose */}
          <div className="bg-rose-50/20 border border-rose-100 rounded-3xl p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-rose-100 pb-2.5">
              <span className="flex items-center gap-1.5 text-rose-800 font-display font-bold text-sm uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-rose-600 flow-rose-200" />
                Threats (External)
              </span>
              <span className="text-[10px] font-mono font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md">HAZARDS</span>
            </div>
            <div className="space-y-2">
              {threats.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center font-sans">No threats identified.</p>
              ) : (
                threats.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveItem(item)}
                    className={`w-full text-left p-3.5 border rounded-2xl transition-all font-sans text-sm flex justify-between items-start gap-2 cursor-pointer ${
                      activeItem?.id === item.id
                        ? 'bg-rose-600 border-rose-600 text-white shadow-md'
                        : 'bg-white hover:border-rose-200 border-slate-100 hover:shadow-sm text-slate-800'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs font-sans tracking-tight">{item.title}</h4>
                      <p className={`text-[11px] mt-1 line-clamp-2 ${activeItem?.id === item.id ? 'text-rose-100' : 'text-slate-500'}`}>
                        {item.description}
                      </p>
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md self-start shrink-0 ${
                      activeItem?.id === item.id ? 'bg-rose-700 text-rose-100' : 'bg-rose-50 text-rose-700'
                    }`}>
                      W:{item.impactScore}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Action Suggestions Card */}
      <div className="min-h-[100px] transition-all duration-300">
        {activeItem ? (
          <div className="bg-gradient-to-r from-indigo-50 to-slate-50 border border-indigo-100 rounded-3xl p-5 md:p-6 space-y-2 shadow-inner">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Strategic AI Action Suggestion
            </span>
            <h4 className="font-display font-bold text-slate-800 text-sm">
              Impact of item: <q className="italic text-indigo-950">{activeItem.title}</q>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-sans">{activeItem.description}</p>
            {activeItem.suggestedAction && (
              <div className="mt-3 p-3.5 bg-white border border-indigo-50 rounded-2xl text-xs font-sans text-slate-700 flex items-start gap-2">
                <div className="p-1 bg-indigo-50 text-indigo-600 rounded-lg shrink-0 mt-0.5">
                  <Lightbulb className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                <div>
                  <span className="block font-bold text-indigo-950 mb-0.5">Action Plan:</span>
                  {activeItem.suggestedAction}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 border border-dashed border-slate-200 rounded-3xl bg-slate-50/40 text-xs font-sans text-slate-400 print-exclude">
            💡 Pro-Tip: Select any card in the strengths, weaknesses, opportunities, or threats quadrants above to view suggested defense actions or success plans.
          </div>
        )}
      </div>
    </div>
  );
}
