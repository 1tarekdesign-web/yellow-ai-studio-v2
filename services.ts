import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { createClient } from '@supabase/supabase-js';
import { GalleryItem, GeminiModel } from './types';

// --- SUPABASE CONFIG ---
const SUPABASE_URL = 'https://spirtroqteolqavorzak.supabase.co';
const SUPABASE_KEY = 'sb_publishable_BCKQLF4nOjugkWkMHzMwNA_EMCRkxkk';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const LOCAL_STORAGE_GALLERY_KEY = 'ay_gallery_backup';

const getAiClient = (customKey?: string) => {
  const apiKey = customKey || process.env.API_KEY || '';
  return new GoogleGenAI({ apiKey });
};

export const GeminiService = {
  generateText: async (prompt: string, model: string = GeminiModel.FLASH, systemInstruction?: string, apiKey?: string): Promise<string> => {
    try {
      const ai = getAiClient(apiKey);
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: systemInstruction ? { systemInstruction } : undefined
      });
      return response.text || "No response generated.";
    } catch (error) {
      console.error("Gemini Text Error:", error);
      return "Error generating text.";
    }
  },

  generateImage: async (prompt: string, model: string = GeminiModel.FLASH_IMAGE, aspectRatio: string = "1:1", apiKey?: string): Promise<string | null> => {
    try {
      const ai = getAiClient(apiKey);
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { imageConfig: { aspectRatio } }
      });
      for (const candidate of response.candidates || []) {
        for (const part of candidate.content.parts) {
            if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
      console.error("Gemini Image Error:", error);
      return null;
    }
  },

  analyzeImage: async (prompt: string, base64Image: string, apiKey?: string): Promise<string> => {
    try {
      const ai = getAiClient(apiKey);
      const response = await ai.models.generateContent({
        model: GeminiModel.PRO,
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
            { text: prompt }
          ]
        }
      });
      return response.text || "Could not analyze image.";
    } catch (error) {
      console.error("Gemini Vision Error:", error);
      return "Error analyzing image.";
    }
  },

  // Multi-image Analysis for Social Media
  analyzeImages: async (parts: any[], apiKey?: string): Promise<string> => {
    try {
      const ai = getAiClient(apiKey);
      const response = await ai.models.generateContent({
        model: GeminiModel.PRO,
        contents: { parts }
      });
      return response.text || "Could not generate report.";
    } catch (error) {
      console.error("Gemini Multi-Vision Error:", error);
      return "Error during multi-image analysis.";
    }
  },

  editImage: async (prompt: string, base64Image: string, apiKey?: string): Promise<string | null> => {
     try {
      const ai = getAiClient(apiKey);
      const response = await ai.models.generateContent({
        model: GeminiModel.FLASH_IMAGE, 
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
            { text: prompt }
          ]
        }
      });
      for (const candidate of response.candidates || []) {
        for (const part of candidate.content.parts) {
            if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
       console.error("Gemini Edit Error:", error);
       return null;
    }
  }
};

export const StorageService = {
  saveToGallery: async (item: GalleryItem) => {
    try {
      const { count } = await supabase.from('gallery').select('*', { count: 'exact', head: true });
      if (count !== null && count >= 100) {
        const { data: oldest } = await supabase.from('gallery').select('id').order('created_at', { ascending: true }).limit(1);
        if (oldest?.[0]) await supabase.from('gallery').delete().eq('id', oldest[0].id);
      }
      await supabase.from('gallery').insert([{ ...item, created_at: new Date().toISOString() }]);
    } catch (e) {
      const stored = localStorage.getItem(LOCAL_STORAGE_GALLERY_KEY);
      const current = stored ? JSON.parse(stored) : [];
      localStorage.setItem(LOCAL_STORAGE_GALLERY_KEY, JSON.stringify([{ ...item, id: Date.now() }, ...current].slice(0, 100)));
    }
  },

  fetchGallery: async (): Promise<GalleryItem[]> => {
    try {
      const { data } = await supabase.from('gallery').select('*').order('created_at', { ascending: false });
      if (data) return data as GalleryItem[];
    } catch (e) {}
    const stored = localStorage.getItem(LOCAL_STORAGE_GALLERY_KEY);
    return stored ? JSON.parse(stored) : [];
  }
};