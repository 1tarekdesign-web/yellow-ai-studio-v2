export enum ToolType {
  PROMPT_ENGINEER = 'PROMPT_ENGINEER',
  IMAGE_GENERATOR = 'IMAGE_GENERATOR',
  PRODUCT_STUDIO = 'PRODUCT_STUDIO',
  PRO_PHOTO_STUDIO = 'PRO_PHOTO_STUDIO',
  GAME = 'GAME',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  CHAT = 'CHAT',
  DESIGN_ANALYST = 'DESIGN_ANALYST',
  GALLERY = 'GALLERY',
  SETTINGS = 'SETTINGS'
}

export enum GeminiModel {
  FLASH = 'gemini-3-flash-preview',
  PRO = 'gemini-3-pro-preview',
  FLASH_IMAGE = 'gemini-2.5-flash-image',
  PRO_IMAGE = 'gemini-3-pro-image-preview',
  FLITE = 'gemini-2.5-flash-lite-latest'
}

export interface GalleryItem {
  id?: number;
  url: string;
  prompt: string;
  tool: string;
  created_at?: string;
}

export interface GameState {
  level: number;
  score: number;
  correctCount: number;
  wrongCount: number;
  section: 1 | 2 | 3 | 4 | 5; // MCQ, True/False, Error Spot, Color, Names
  view: 'DASHBOARD' | 'MAP' | 'QUIZ';
  lifelines: {
    fiftyFifty: number; // No longer used as count, but kept for backward compatibility if needed
    askAi: number;
    skip: number;
    timeFreeze: number;
  };
  history: string[]; // "My Info"
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string;
}

export interface AppSettings {
  language: 'ar' | 'en';
  theme: 'dark' | 'light';
  customApiKey: string;
}