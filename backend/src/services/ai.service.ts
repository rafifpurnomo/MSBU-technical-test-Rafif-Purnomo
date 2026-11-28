
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_STUDIO_API_KEY!,
});

export const aiService = {
  analyzeCV: async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_STUDIO_MODEL!,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const content = response.text;

    if (!content) {
      throw new Error("Gemini returned an empty response");
    }

    return content;
  },
};
