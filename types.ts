export interface DiagnosisHypothesis {
  diagnosis: string;
  confidence: number;
  supportingEvidence: string[];
  contradictoryEvidence: string[];
}

export interface AnalysisResult {
  hypotheses: DiagnosisHypothesis[];
  nextSteps: string[];
  synthesisSummary: string;
}

export interface AppState {
  textInput: string;
  imageFile: File | null;
  videoFile: File | null;
  imagePreviewUrl: string | null;
  videoPreviewUrl: string | null;
  isAnalyzing: boolean;
  result: AnalysisResult | null;
  error: string | null;
}

export type InputMode = 'text' | 'image' | 'video';