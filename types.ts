
export type Grade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface Product {
  id: string;
  name: string;
  brand: string;
  score: number;
  grade: Grade;
  nova: number;
  sugar: string;
  salt: string;
  fat: string;
  ingredients: string[];
  additives: string[];
  description: string;
  labVerified: boolean;
  energy: string;
  protein: string;
  carbs?: string;
  fiber?: string;
  groundingSources?: Array<{
    title: string;
    uri: string;
  }>;
}

export interface BrandSimulation {
  sugar: number;
  salt: number;
  fiber: number;
  protein: number;
}

export interface SimulationResult {
  score: number;
  grade: Grade;
  suggestions: string[];
}
