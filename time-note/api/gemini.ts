
import { GoogleGenAI, Type } from "@google/genai";

export const config = {
  maxDuration: 30,
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { action, payload } = req.body;
  if (!process.env.API_KEY) {
    return res.status(500).json({ error: 'API_KEY is not set in environment variables' });
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    switch (action) {
      case 'searchLocation':
        const searchResponse = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: `Find the exact location name and Google Maps URL for: "${payload.query}"`,
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: payload.latLng ? {
              retrievalConfig: {
                latLng: {
                  latitude: payload.latLng.latitude,
                  longitude: payload.latLng.longitude
                }
              }
            } : undefined
          },
        });
        const chunks = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const results = chunks.filter((c: any) => c.maps).map((c: any) => ({
          title: c.maps.title,
          uri: c.maps.uri
        }));
        return res.status(200).json(results);

      case 'suggestEventDetails':
        const suggestResponse = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Extract calendar event details from: "${payload.userInput}"\n\nAvailable Tags:\n${payload.tagListContext}`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                tagId: { type: Type.STRING },
              },
              required: ["title", "description", "tagId"],
            },
          },
        });
        return res.status(200).json(JSON.parse(suggestResponse.text || '{}'));

      case 'chat':
        const chatResponse = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: payload.chatInput,
          config: {
            systemInstruction: payload.systemPrompt,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                answer: { type: Type.STRING },
                relatedEventIds: { 
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["answer"]
            }
          }
        });
        return res.status(200).json(JSON.parse(chatResponse.text || '{}'));

      default:
        return res.status(400).json({ error: 'Unknown action' });
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({ error: error.message });
  }
}
