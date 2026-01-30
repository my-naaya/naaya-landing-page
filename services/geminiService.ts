import { GoogleGenAI } from "@google/genai";
import { StoryParams } from "../types";

const getClient = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("API Key not found in import.meta.env.VITE_GEMINI_API_KEY");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateStoryPreview = async (params: StoryParams): Promise<string> => {
  const client = getClient();

  if (!client) {
    return "La clé API n'est pas configurée. Impossible de générer l'histoire pour le moment.";
  }

  const prompt = `
    Tu es un conteur pour enfants bienveillant et poétique.
    Rédige un très court extrait (3 phrases maximum) du début d'une histoire pour enfant.
    L'histoire se passe dans cette culture : ${params.culture}.
    Le thème est : ${params.theme}.
    Le ton doit être magique, immersif et adapté à un enfant de 5 ans.
    Réponds uniquement par le texte de l'histoire en français.
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Low latency
      }
    });

    return response.text || "Une erreur magique s'est produite...";
  } catch (error) {
    console.error("Error generating story:", error);
    return "Oups, nos conteurs sont en pause café. Réessayez plus tard !";
  }
};