export interface DecisionOption {
  id: string;
  name: string;
  description?: string;
}

export interface ProConItem {
  id: string;
  optionId: string;
  type: 'pro' | 'con';
  title: string;
  description: string;
  impact: number; // 1-5 (low to high impact)
  category: string;
  isActive: boolean; // Custom state: User can toggle it to see "What-If" score changes
}

export interface SwotItem {
  id: string;
  category: 'strength' | 'weakness' | 'opportunity' | 'threat';
  title: string;
  description: string;
  impactScore: number; // 1-5
  suggestedAction?: string; // Action item to capitalize or mitigate
}

export interface MatrixCriterion {
  id: string;
  name: string;
  weight: number; // 1-5 importance
}

export interface MatrixScore {
  optionId: string;
  criterionId: string;
  score: number; // 1-10 level of fulfillment
  reasoning: string;
}

export interface Verdict {
  recommendedOptionId: string;
  confidenceScore: number; // 0-100%
  summary: string;
  rationale: string[];
  blindspots: string[];
  immediateSteps: string[];
}

export interface DecisionAnalysis {
  id: string;
  title: string;
  createdAt: string;
  context: string;
  options: DecisionOption[];
  prosCons: ProConItem[];
  swots: { [optionId: string]: SwotItem[] };
  criteria: MatrixCriterion[];
  matrixScores: MatrixScore[];
  verdict: Verdict;
  // User gut-feel tracking
  initialGutFeelOptionId?: string;
  finalGutFeelOptionId?: string;
  notes?: string;
}
