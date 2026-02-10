import { GoogleGenerativeAI } from "@google/generative-ai";
import { StoryParams } from "../types";

const getClient = () => {
  // En Next.js, on utilise process.env au lieu de import.meta.env
  // NEXT_PUBLIC_ permet l'accès côté client
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("Clé API Gemini non trouvée dans process.env.NEXT_PUBLIC_GEMINI_API_KEY");
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

export const generateStoryPreview = async (params: StoryParams): Promise<string> => {
  const genAI = getClient();

  if (!genAI) {
    return "La clé API n'est pas configurée. Impossible de générer l'histoire pour le moment.";
  }

  // Utilisation du modèle flash pour la rapidité
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
  });

  const prompt = `
    Tu es un conteur pour enfants bienveillant et poétique.
    Rédige un très court extrait (3 phrases maximum) du début d'une histoire pour enfant.
    L'histoire se passe dans cette culture : ${params.culture}.
    Le thème est : ${params.theme}.
    Le ton doit être magique, immersif et adapté à un enfant de 5 ans.
    Réponds uniquement par le texte de l'histoire en français.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return text || "Une erreur magique s'est produite...";
  } catch (error) {
    console.error("Error generating story:", error);
    return "Oups, nos conteurs sont en pause café. Réessayez plus tard !";
  }
};