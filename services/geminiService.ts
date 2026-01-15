
import { GoogleGenAI, Type } from "@google/genai";
import { AITip, ToneSettings } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getToneAdvice(settings: ToneSettings): Promise<AITip> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user has an electric guitar app with the following settings:
        Gain: ${settings.gain * 100}%
        Distortion: ${settings.distortion * 100}%
        Tone: ${settings.tone * 100}%
        Reverb: ${settings.reverb * 100}%
        
        Give a short (max 150 chars) pro-guitarist tip about this specific tone. Be creative and cool.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING }
          },
          required: ["title", "content"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      title: "Rock On!",
      content: "Keep shredding. Try pushing that gain for more sustain."
    };
  }
}
