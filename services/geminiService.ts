import { GoogleGenAI, Type } from "@google/genai";
import { Series, SearchResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System prompt context for the AI
const CATALOG_CONTEXT = (catalog: Series[]) => `
You are an intelligent search assistant for "HilalStream", a streaming platform. 
The current catalog of shows is as follows (JSON format):
${JSON.stringify(catalog.map(s => ({ id: s.id, title: s.title, description: s.description, tags: s.tags, cast: s.cast })))}
`;

export const getSmartRecommendations = async (query: string, catalog: Series[]): Promise<SearchResult[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User query: "${query}"`,
      config: {
        systemInstruction: CATALOG_CONTEXT(catalog) + `
        Analyze the user's query and find the best matching shows from the catalog.
        If the user asks for a mood (e.g., "sad", "excited"), infer the genre.
        Return a JSON array of objects with 'seriesId' and a short 'reason' why it matches.
        Sort by relevance. Max 5 results.
        `,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              seriesId: { type: Type.STRING },
              reason: { type: Type.STRING }
            },
            required: ["seriesId", "reason"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as SearchResult[];
  } catch (error) {
    console.error("Gemini Search Error:", error);
    return [];
  }
};

export const getSeriesTrivia = async (series: Series): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a fun, short, engaging "Did you know?" trivia fact for a fictional show titled "${series.title}" with description "${series.description}". Make it sound authentic to the show's theme. Keep it under 30 words.`,
    });
    return response.text || "Trivia unavailable.";
  } catch (error) {
    console.error("Gemini Trivia Error:", error);
    return "Did you know? This series was filmed in 4 different countries.";
  }
};

export const getMoodBasedSuggestion = async (mood: string, catalog: Series[]): Promise<string> => {
   try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `The user is feeling "${mood}". Suggest one show from the catalog to watch right now. Return only the ID of the show.`,
      config: {
        systemInstruction: CATALOG_CONTEXT(catalog),
        temperature: 0.7,
      }
    });
    return response.text?.trim() || "";
   } catch (error) {
     return "";
   }
}
