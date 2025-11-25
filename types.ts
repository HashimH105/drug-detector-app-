
export interface ElementData {
  number: number;
  symbol: string;
  name: string;
  category: string;
  group: number;
  period: number;
}

export interface PredictionResult {
  class: string;
  confidence: number;
  probabilities: Record<string, number>;
  features: Record<string, any>;
}

export interface BackendResponse {
  prediction: string;
  confidence: number;
  probabilities: Record<string, number>;
  features: Record<string, any>;
  status: 'success' | 'error';
  message?: string;
}
