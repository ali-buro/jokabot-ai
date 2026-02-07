import { GoogleGenAI, Type } from "@google/genai";
import { JokeResponseItem } from '../types';

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const FALLBACK_JOKES: JokeResponseItem[] = [
  {
    setup: "Pourquoi les plongeurs plongent-ils toujours en arrière et jamais en avant ?",
    punchline: "Parce que sinon ils tombent dans le bateau.",
    visualDescription: "fallback_diver",
    source: "Classique"
  },
  {
    setup: "Que fait une fraise sur un cheval ?",
    punchline: "Tagada Tagada !",
    visualDescription: "fallback_strawberry",
    source: "Carambar"
  },
  {
    setup: "C'est l'histoire d'un pingouin qui respire par les fesses.",
    punchline: "Un jour il s'assoit et il meurt.",
    visualDescription: "fallback_penguin",
    source: "Blagues.com"
  },
  {
    setup: "Quel est le comble pour un électricien ?",
    punchline: "De ne pas être au courant.",
    visualDescription: "fallback_electrician",
    source: "Devinette"
  }
];

/**
 * Fetches popular jokes from the web using Google Search grounding.
 */
export const fetchTrendingJokes = async (): Promise<JokeResponseItem[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Trouve 3 blagues très drôles et populaires qui circulent sur internet récemment ou qui sont des classiques indémodables. Cherche celles qui ont beaucoup de réactions. Pour chaque blague, fournis le setup, la chute (punchline), et une description visuelle détaillée pour générer une image drôle style cartoon/BD.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              setup: {
                type: Type.STRING,
                description: "Le début de la blague ou la mise en situation."
              },
              punchline: {
                type: Type.STRING,
                description: "La fin drôle de la blague."
              },
              visualDescription: {
                type: Type.STRING,
                description: "Une description visuelle précise (en anglais) pour un générateur d'images, style cartoon, coloré."
              },
              source: {
                type: Type.STRING,
                description: "Le site web ou la source approximative où la blague a été trouvée."
              }
            },
            required: ["setup", "punchline", "visualDescription", "source"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as JokeResponseItem[];
    }
    return FALLBACK_JOKES;
  } catch (error) {
    console.error("Error fetching jokes (likely quota exceeded), using fallback:", error);
    // Return fallback jokes so the app remains usable even without API quota
    return FALLBACK_JOKES;
  }
};

/**
 * Generates an image based on the prompt using Gemini.
 */
export const generateJokeImage = async (prompt: string): Promise<string | null> => {
  // 1. Handle Pre-defined Fallbacks to save quota and speed up loading
  if (prompt === "fallback_diver") {
    return "https://images.unsplash.com/photo-1544552866-d3ed42536cfd?q=80&w=800&auto=format&fit=crop"; 
  }
  if (prompt === "fallback_penguin") {
    return "https://images.unsplash.com/photo-1598439210625-5067c578f3f6?q=80&w=800&auto=format&fit=crop";
  }
  if (prompt === "fallback_strawberry") {
    return "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?q=80&w=800&auto=format&fit=crop";
  }
  if (prompt === "fallback_electrician") {
    return "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=800&auto=format&fit=crop";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `High quality, funny, cartoon style illustration, vibrant colors. ${prompt}`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    // Return a generic "Image Unavailable" placeholder instead of null/crashing
    return "https://placehold.co/800x800/1e293b/475569?text=Image+Non+Disponible&font=roboto";
  }
};