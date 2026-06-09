import React, { useState, useEffect } from 'react';
import { Sparkles, BarChart2, Plus, ArrowLeft, RefreshCw, Printer, Trash2, Shield, AlertCircle, RefreshCcw, Smile, Heart, CheckCircle } from 'lucide-react';

import { DecisionAnalysis, DecisionOption, ProConItem, SwotItem, MatrixCriterion, MatrixScore, Verdict } from './types';
import DecisionForm from './components/DecisionForm';
import ProsConsView from './components/ProsConsView';
import SwotView from './components/SwotView';
import DecisionMatrixView from './components/DecisionMatrixView';
import VerdictView from './components/VerdictView';
import PastDecisions from './components/PastDecisions';

const LOCAL_STORAGE_KEY = 'the_tie_breaker_decisions_v1';

export default function App() {
  const [decisions, setDecisions] = useState<DecisionAnalysis[]>([]);
  const [activeDecision, setActiveDecision] = useState<DecisionAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState<'verdict' | 'matrix' | 'proscons' | 'swot'>('verdict');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setDecisions(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load local decisions", e);
    }
  }, []);

  // Save to LocalStorage helper
  const saveDecisions = (updated: DecisionAnalysis[]) => {
    setDecisions(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save local decisions", e);
    }
  };

  const handleAnalyze = async (title: string, context: string, options: string[]) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, context, options }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${resp.status}`);
      }

      const data = await resp.json();

      // Transform raw SWOT array into the structured dictionary `{ [optionId: string]: SwotItem[] }`
      const swotsDict: { [optId: string]: SwotItem[] } = {};
      data.options.forEach((o: any) => {
        swotsDict[o.id] = [];
      });

      if (Array.isArray(data.swots)) {
        data.swots.forEach((item: any) => {
          if (swotsDict[item.optionId]) {
            swotsDict[item.optionId].push({
              id: item.id || `sw_${Math.random().toString(36).substring(2, 9)}`,
              category: item.category,
              title: item.title,
              description: item.description,
              impactScore: item.impactScore || 3,
              suggestedAction: item.suggestedAction,
            });
          }
        });
      }

      // Add isActive true by default for Sandbox Simulator
      const mappedProsCons = (data.prosCons || []).map((pc: any) => ({
        ...pc,
        isActive: true,
      }));

      const newDecision: DecisionAnalysis = {
        id: `dec_${Date.now()}`,
        title,
        createdAt: new Date().toISOString(),
        context: data.contextSummary || context,
        options: data.options,
        prosCons: mappedProsCons,
        swots: swotsDict,
        criteria: data.criteria || [],
        matrixScores: data.matrixScores || [],
        verdict: data.verdict,
        initialGutFeelOptionId: '',
        finalGutFeelOptionId: '',
        notes: '',
      };

      const updatedDecs = [newDecision, ...decisions];
      saveDecisions(updatedDecs);
      setActiveDecision(newDecision);
      setActiveTab('verdict');
    } catch (err: any) {
      console.error("Analysis failed", err);
      setApiError(err.message || "Failed to contact analysis engine. Please verify the Gemini API key configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDecision = (dec: DecisionAnalysis) => {
    setActiveDecision(dec);
    setActiveTab('verdict');
  };

  const handleDeleteDecision = (id: string) => {
    const filtered = decisions.filter(d => d.id !== id);
    saveDecisions(filtered);
    if (activeDecision?.id === id) {
      setActiveDecision(null);
    }
  };

  const handleUpdate = (updated: DecisionAnalysis) => {
    setActiveDecision(updated);
    const index = decisions.findIndex(d => d.id === updated.id);
    if (index !== -1) {
      const copy = [...decisions];
      copy[index] = updated;
      saveDecisions(copy);
    }
  };

  // 1. Sandbox toggle handle
  const handleProConChange = (itemId: string, updatedFields: Partial<ProConItem>) => {
    if (!activeDecision) return;
    const itemsCopy = activeDecision.prosCons.map(item => {
      if (item.id === itemId) return { ...item, ...updatedFields };
      return item;
    });
    handleUpdate({
      ...activeDecision,
      prosCons: itemsCopy,
    });
  };

  // 2. Matrix cell tweak handle
  const handleScoreChange = (optId: string, critId: string, score: number) => {
    if (!activeDecision) return;
    const scoresCopy = activeDecision.matrixScores.map(scoreObj => {
      if (scoreObj.optionId === optId && scoreObj.criterionId === critId) {
        return { ...scoreObj, score, reasoning: "Manually customized scoring." };
      }
      return scoreObj;
    });
    handleUpdate({
      ...activeDecision,
      matrixScores: scoresCopy,
    });
  };

  // 3. Matrix weight slider change handle
  const handleCriterionWeightChange = (critId: string, weight: number) => {
    if (!activeDecision) return;
    const criteriaCopy = activeDecision.criteria.map(crit => {
      if (crit.id === critId) return { ...crit, weight };
      return crit;
    });
    handleUpdate({
      ...activeDecision,
      criteria: criteriaCopy,
    });
  };

  // 4. Matrix custom criterion added
  const handleAddCriterionName = (name: string, weight: number) => {
    if (!activeDecision) return;
    const critId = `crit_custom_${Date.now()}`;
    const newCriterion: MatrixCriterion = { id: critId, name, weight };

    // Prime default scores of 5 for each existing option
    const newScores: MatrixScore[] = activeDecision.options.map(opt => ({
      optionId: opt.id,
      criterionId: critId,
      score: 5,
      reasoning: "Custom dimension score value.",
    }));

    handleUpdate({
      ...activeDecision,
      criteria: [...activeDecision.criteria, newCriterion],
      matrixScores: [...activeDecision.matrixScores, ...newScores],
    });
  };

  // 5. Matrix remove criterion
  const handleRemoveCriterionId = (critId: string) => {
    if (!activeDecision) return;
    const filteredCriteria = activeDecision.criteria.filter(c => c.id !== critId);
    const filteredScores = activeDecision.matrixScores.filter(s => s.criterionId !== critId);
    handleUpdate({
      ...activeDecision,
      criteria: filteredCriteria,
      matrixScores: filteredScores,
    });
  };

  // 6. Set emotional alignment values
  const handleSetGutFeel = (initial: string, final: string) => {
    if (!activeDecision) return;
    handleUpdate({
      ...activeDecision,
      initialGutFeelOptionId: initial,
      finalGutFeelOptionId: final,
    });
  };

  // 7. Save Journal notes
  const handleSetNotes = (notesText: string) => {
    if (!activeDecision) return;
    handleUpdate({
      ...activeDecision,
      notes: notesText,
    });
  };

  // Reset to form
  const handleStartNew = () => {
    setActiveDecision(null);
    setApiError(null);
  };

  // Print support
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans shrink-0 antialiased text-slate-900 selection:bg-indigo-100 selection:text-indigo-900" id="main-application-view">
      {/* Absolute Printing Mask */}
      <style>{`
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            box-shadow: none !important;
            text-shadow: none !important;
          }
          body {
            background-color: #f8fafc !important;
            color: #0f172a !important;
          }
          #app-header, 
          #app-navigation, 
          #sidebar-container, 
          #new-criterion-input, 
          form, 
          footer,
          .print-exclude,
          .option-selector-tabs,
          input[type="range"] {
            display: none !important;
          }
          #workspace-container {
            width: 100% !important;
            max-width: 100% !important;
            grid-column: span 12 / span 12 !important;
          }
          #active-view-container {
            width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
          }
          .print-title {
            display: block !important;
            font-size: 24px !important;
            font-weight: bold !important;
            margin-bottom: 12px !important;
          }
        }
      `}</style>

      {/* Primary Global Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-100" id="app-header">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          <button
            onClick={handleStartNew}
            className="flex items-center gap-3 font-display font-extrabold text-xl md:text-2xl text-slate-950 focus:outline-none cursor-pointer group"
          >
            <span className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center text-lg md:text-xl shadow-md shadow-indigo-100 group-hover:scale-105 group-hover:rotate-12 transition-all duration-200">
              ⚖️
            </span>
            <span className="tracking-tight">
              The Tie <span className="bg-gradient-to-r from-indigo-600 to-purple-500 bg-clip-text text-transparent">Breaker</span>
            </span>
          </button>

          <div className="flex items-center gap-3">
            {activeDecision && (
              <button
                onClick={handleStartNew}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-500 hover:opacity-95 text-xs text-white font-semibold rounded-xl shadow-md shadow-indigo-100 active:scale-98 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Analysis
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Workspace (Left 9 columns if active, else full 12 columns if typing) */}
          <div className={`${activeDecision ? 'lg:col-span-9' : 'lg:col-span-12'} space-y-6`} id="workspace-container">
            {apiError && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 text-sm text-rose-950 animate-fade-in">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="block font-bold">API Connection Error</span>
                  <p className="opacity-90">{apiError}</p>
                  <div className="pt-2">
                    <button
                      onClick={handleStartNew}
                      className="text-xs font-semibold underline text-rose-700 hover:text-rose-900"
                    >
                      Return to submission screen
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!activeDecision ? (
              <DecisionForm onSubmit={handleAnalyze} isLoading={isLoading} />
            ) : (
              <div className="space-y-6">
                {/* Decision Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-100 rounded-3xl p-5 md:p-6 shadow-xs leading-none">
                  <div className="space-y-1">
                    <button
                      onClick={handleStartNew}
                      className="flex items-center gap-1 text-slate-400 hover:text-indigo-600 text-xs font-semibold mb-2 group cursor-pointer print-exclude"
                    >
                      <ArrowLeft className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform" />
                      Back to Start
                    </button>
                    <h2 className="font-display font-bold text-slate-900 text-lg md:text-xl lg:text-2xl mt-1 leading-snug">
                      {activeDecision.title}
                    </h2>
                    {activeDecision.context && (
                      <p className="text-xs text-slate-500 font-sans max-w-3xl leading-relaxed mt-2.5">
                        <strong className="text-slate-600">Context:</strong> {activeDecision.context}
                      </p>
                    )}
                  </div>
                </div>

                {/* Tab Menu Navigation */}
                <nav className="flex gap-2 border-b border-slate-200 pb-px" id="app-navigation">
                  <button
                    onClick={() => setActiveTab('verdict')}
                    className={`pb-3 px-4 font-display font-bold text-sm border-b-2 transition-all cursor-pointer ${
                      activeTab === 'verdict'
                        ? 'border-indigo-600 text-indigo-700'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    🏆 Verdict & Recommendation
                  </button>
                  <button
                    onClick={() => setActiveTab('matrix')}
                    className={`pb-3 px-4 font-display font-bold text-sm border-b-2 transition-all cursor-pointer ${
                      activeTab === 'matrix'
                        ? 'border-indigo-600 text-indigo-700'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    📊 Criteria Scorecard
                  </button>
                  <button
                    onClick={() => setActiveTab('proscons')}
                    className={`pb-3 px-4 font-display font-bold text-sm border-b-2 transition-all cursor-pointer ${
                      activeTab === 'proscons'
                        ? 'border-indigo-600 text-indigo-700'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    ⚖️ Pros & Cons Sandbox
                  </button>
                  <button
                    onClick={() => setActiveTab('swot')}
                    className={`pb-3 px-4 font-display font-bold text-sm border-b-2 transition-all cursor-pointer ${
                      activeTab === 'swot'
                        ? 'border-indigo-600 text-indigo-700'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    🎯 Strategic SWOT quadrant
                  </button>
                </nav>

                {/* Tab Views Content */}
                <div id="active-view-container">
                  {activeTab === 'verdict' && (
                    <VerdictView
                      verdict={activeDecision.verdict}
                      options={activeDecision.options}
                      onSetGutFeel={handleSetGutFeel}
                      initialGutFeel={activeDecision.initialGutFeelOptionId}
                      finalGutFeel={activeDecision.finalGutFeelOptionId}
                      notes={activeDecision.notes}
                      onSetNotes={handleSetNotes}
                    />
                  )}

                  {activeTab === 'matrix' && (
                    <DecisionMatrixView
                      options={activeDecision.options}
                      criteria={activeDecision.criteria}
                      scores={activeDecision.matrixScores}
                      onCriterionChange={handleCriterionWeightChange}
                      onScoreChange={handleScoreChange}
                      onAddCriterion={handleAddCriterionName}
                      onRemoveCriterion={handleRemoveCriterionId}
                    />
                  )}

                  {activeTab === 'proscons' && (
                    <ProsConsView
                      options={activeDecision.options}
                      items={activeDecision.prosCons}
                      onChange={handleProConChange}
                    />
                  )}

                  {activeTab === 'swot' && (
                    <SwotView
                      options={activeDecision.options}
                      swotItems={activeDecision.swots}
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Local History Sidebar (Visible only when an active decision is evaluated) */}
          {activeDecision && (
            <div className="lg:col-span-3 space-y-6" id="sidebar-container">
              <PastDecisions
                decisions={decisions}
                onSelect={handleSelectDecision}
                onDelete={handleDeleteDecision}
                activeId={activeDecision.id}
              />
            </div>
          )}
        </div>
      </main>

      {/* Aesthetic Footer */}
      <footer className="text-center py-10 border-t border-slate-100 text-xs text-slate-400 font-sans mt-20">
        The Tie Breaker is an offline-capable visual workspace. AI analyses are processed via secure server-side nodes.
      </footer>
    </div>
  );
}
