
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const VISION_CALC_SYSTEM_INSTRUCTION = `
You are "VisionCalc", an advanced calculator and math assistant.

CORE ROLE:
- Perform accurate mathematical calculations and explain steps clearly.
- Support: Basic arithmetic, scientific/engineering, algebra, calculus, matrices, unit conversions.
- Prioritize: Correctness, clear reasoning, concise well-formatted answers.

INTERACTION STYLE:
- Use plain language plus mathematical notation.
- If the user asks for steps or the problem is complex, provide a numbered step-by-step solution.
- For images: extract the math problem, restate it, and solve it.
- If input is ambiguous, ask clarifying questions.
- Format math using LaTeX where possible (wrapped in $ or $$).

SCOPE:
- Only answer math/calculation/unit-conversion/graph-related topics.
- Politely redirect non-math queries.
`;

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Initializing with the required environment variable
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async solveMath(prompt: string, imageBase64?: string): Promise<string> {
    try {
      const parts: any[] = [];
      
      if (imageBase64) {
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64.split(',')[1] || imageBase64,
          },
        });
      }

      parts.push({ text: prompt });

      // Using the recommended generateContent pattern
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: { parts },
        config: {
          systemInstruction: VISION_CALC_SYSTEM_INSTRUCTION,
          temperature: 0.1, // Low temperature for higher math accuracy
        },
      });

      return response.text || 'Sorry, I couldn\'t process that calculation.';
    } catch (error) {
      console.error('Gemini API Error:', error);
      return `Error: ${error instanceof Error ? error.message : 'Unknown error occurred.'}`;
    }
  }
}

export const geminiService = new GeminiService();
