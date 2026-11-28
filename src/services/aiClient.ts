import type { AppLanguage, QuizMood, QuizPace, QuizTexture } from '../data/menuCatalog';

export interface ConciergeResponse {
  greeting: string;
  recommendations: Array<{ dishId: string; reason: string }>;
}

export interface CravingDnaResponse {
  archetypeTitle: string;
  dnaSummary: string;
  primaryDishId: string;
  runnerUpIds: string[];
  pairingTip: string;
}

export interface MysteryNoteResponse {
  bitiNote: string;
}

export interface MealPlannerResponse {
  comboTitle: string;
  comboPitch: string;
  dishIds: string[];
  savingsTip: string;
}

export interface SnapFindResponse {
  identifiedFood: string;
  description: string;
  matchedDishIds: string[];
}

export class AiServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'AI_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    code?: string;
  };

  if (!res.ok) {
    throw new AiServiceError(
      data.error || 'Could not reach Urban Bites AI right now.',
      res.status,
      data.code || 'AI_ERROR'
    );
  }
  return data as T;
}

export function requestAiConcierge(params: {
  craving: string;
  budget: number;
  vegOnly: boolean;
  language: AppLanguage;
}): Promise<ConciergeResponse> {
  return postJson<ConciergeResponse>('/api/ai/concierge', params);
}

export function requestCravingDna(params: {
  mood: QuizMood;
  texture: QuizTexture;
  pace: QuizPace;
  language: AppLanguage;
}): Promise<CravingDnaResponse> {
  return postJson<CravingDnaResponse>('/api/ai/craving-dna', params);
}

export function requestMysteryBiteNote(params: {
  dishId: string;
  language: AppLanguage;
}): Promise<MysteryNoteResponse> {
  return postJson<MysteryNoteResponse>('/api/ai/mystery-bite', params);
}

export function requestMealPlanner(params: {
  budget: number;
  people: number;
  vegOnly: boolean;
  mood: string;
  language: AppLanguage;
}): Promise<MealPlannerResponse> {
  return postJson<MealPlannerResponse>('/api/ai/meal-planner', params);
}

export function requestSnapFind(params: {
  imageBase64: string;
  mimeType: string;
  language: AppLanguage;
}): Promise<SnapFindResponse> {
  return postJson<SnapFindResponse>('/api/ai/snap-find', params);
}
