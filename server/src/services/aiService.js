import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const apiKey = process.env.GEMINI_API_KEY;

export const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateRecommendations = async (watchHistory) => {
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  // Formatting the user's history for the prompt
  const historyText = watchHistory.map(entry => 
    `- Media ID: ${entry.media_id} (${entry.media_type}), Status: ${entry.status}, Rating: ${entry.rating || 'N/A'}/10`
  ).join('\n');

  const prompt = `
You are an expert movie and anime recommendation engine.
Based on the user's watch history below, recommend 6 new items (can be a mix of movies, tv series, and anime).
Do NOT recommend items they have already watched or plan to watch.

User History:
${historyText || "User has no history yet. Recommend popular, critically acclaimed items across genres."}

Return ONLY valid JSON matching this schema exactly, with no markdown formatting or extra text:
{
  "recommendations": [
    {
      "media_id": "string (the exact ID in TMDB or AniList)",
      "media_type": "string (must be 'movie', 'tv', or 'anime')",
      "title": "string",
      "reason": "string (a 1-2 sentence personalized reason why you recommend this based on their history)"
    }
  ]
}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
        responseMimeType: "application/json",
      }
    });

    const data = JSON.parse(response.text);
    return data.recommendations;
  } catch (error) {
    console.error('Gemini AI Error:', error);
    throw error;
  }
};
