import { GoogleGenAI, Type } from "@google/genai";
import { Vector3 } from '../types';

let genAI: GoogleGenAI | null = null;

const initializeGemini = () => {
    if (!genAI && process.env.API_KEY) {
        genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return genAI;
};

export const generateCustomShape = async (description: string): Promise<Vector3[]> => {
    const ai = initializeGemini();
    if (!ai) {
        throw new Error("API Key not found or Gemini not initialized");
    }

    const prompt = `
    Generate a 3D point cloud representing: "${description}".
    Return a JSON object with a single property 'points', which is an array of objects having x, y, z coordinates.
    The coordinates should be roughly normalized between -4 and 4.
    Limit the number of points to roughly 50-100 key structure points (the frontend will interpolate more).
    The points should describe the surface or volume of the requested shape.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        points: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    x: { type: Type.NUMBER },
                                    y: { type: Type.NUMBER },
                                    z: { type: Type.NUMBER }
                                }
                            }
                        }
                    }
                }
            }
        });

        const text = response.text;
        if (!text) return [];

        const cleanText = text.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
        const json = JSON.parse(cleanText);
        return json.points || [];
    } catch (error) {
        console.error("Gemini Shape Generation Error:", error);
        return [];
    }
};

export const interpretVibe = async (gestureState: string): Promise<{color: string, speed: number}> => {
   // Mock implementation for "Live Vibe" interpretation if needed
   // Could be used to dynamically change color based on "Angry fist" vs "Open palm"
   return { color: '#ffffff', speed: 1 };
}