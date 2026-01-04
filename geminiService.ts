
import { GoogleGenAI, Type } from "@google/genai";
import { Product, Grade } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeProduct(query: string): Promise<Product | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Audit this food product or category: "${query}". 
      Provide a detailed nutritional analysis based on common market versions of this product. 
      If it's a specific brand, try to use real data. 
      Use Google Search to find recent nutritional data if needed.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            brand: { type: Type.STRING },
            score: { type: Type.NUMBER, description: "A score from 0-100 based on healthiness" },
            grade: { type: Type.STRING, enum: ["A", "B", "C", "D", "E"] },
            nova: { type: Type.NUMBER, description: "NOVA classification 1-4" },
            sugar: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            salt: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            fat: { type: Type.STRING, enum: ["Low", "Medium", "High", "Very High"] },
            ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            additives: { type: Type.ARRAY, items: { type: Type.STRING } },
            description: { type: Type.STRING },
            energy: { type: Type.STRING },
            protein: { type: Type.STRING },
            carbs: { type: Type.STRING },
            fiber: { type: Type.STRING },
          },
          required: ["name", "brand", "score", "grade", "nova", "sugar", "salt", "fat", "ingredients", "additives", "description", "energy", "protein"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Reference",
      uri: chunk.web?.uri || ""
    })).filter((s: any) => s.uri !== "") || [];

    return {
      ...data,
      id: `ai-${Date.now()}`,
      labVerified: false,
      groundingSources: sources
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
}

export async function optimizeRecipe(ingredients: string[], simulation: any) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `As a food scientist, suggest 3 specific recipe reformulations to improve the health grade of a product with these nutrients: 
      Sugar: ${simulation.sugar}g, Fiber: ${simulation.fiber}g, Protein: ${simulation.protein}g. 
      Current ingredients: ${ingredients.join(", ")}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            }
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    return [];
  }
}
