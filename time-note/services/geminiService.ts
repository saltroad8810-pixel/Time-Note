
import { Tag } from "../types";

async function callProxy(action: string, payload: any) {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'API call failed');
  }
  return response.json();
}

export async function searchLocation(query: string, latLng?: { latitude: number, longitude: number }) {
  try {
    return await callProxy('searchLocation', { query, latLng });
  } catch (error) {
    console.error("Gemini Maps Search Error:", error);
    return [];
  }
}

export async function suggestEventDetails(userInput: string, availableTags: Tag[]) {
  const tagListContext = availableTags.map(t => `ID: "${t.id}", 名: "${t.name}"`).join("\n");
  try {
    return await callProxy('suggestEventDetails', { userInput, tagListContext });
  } catch (error) {
    console.error("Gemini Suggestion Error:", error);
    return null;
  }
}

export async function analyzeAttachment(base64Data: string, mimeType: string, availableTags: Tag[]) {
  const tagListContext = availableTags.map(t => `ID: "${t.id}", 名: "${t.name}"`).join("\n");
  const base64Content = base64Data.split(',')[1];

  try {
    return await callProxy('analyzeAttachment', { base64Content, mimeType, tagListContext });
  } catch (error) {
    console.error("Gemini Vision Analysis Error:", error);
    return null;
  }
}

export async function chatWithGemini(chatInput: string, systemPrompt: string) {
  try {
    return await callProxy('chat', { chatInput, systemPrompt });
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return { answer: "エラーが発生しました。" };
  }
}
