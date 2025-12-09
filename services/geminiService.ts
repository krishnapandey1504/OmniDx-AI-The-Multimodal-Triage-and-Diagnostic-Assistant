import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Helper to convert File to Base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzePatientData = async (
  textData: string,
  imageFile: File | null,
  videoFile: File | null
): Promise<AnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set the API_KEY environment variable.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const parts: any[] = [];

  // 1. Add System/Contextual Prompt
  const prompt = `
    You are OmniDx-AI, a Senior Clinical Data Synthesis Agent. 
    Your task is to process the following multimodal patient data (Text, Image, Video) and generate a diagnostic assessment.
    
    Inputs Provided:
    1. Text/EHR Context: ${textData || "None provided"}
    2. Visual Data (Image): ${imageFile ? "Attached X-ray/Scan/Photo" : "None provided"}
    3. Observational Data (Video/Audio): ${videoFile ? "Attached Patient Video" : "None provided"}

    Directive:
    - Analyze all inputs simultaneously.
    - Correlate findings to form a cohesive clinical picture.
    - Provide a prioritized list of diagnostic hypotheses.
    - List specific evidence from the inputs (explicitly mentioning source: Text, Image, or Video).
    - Provide actionable next steps.
    
    IMPORTANT: Return the response strictly as a JSON object matching the defined schema.
  `;
  
  parts.push({ text: prompt });

  // 2. Add Image Part
  if (imageFile) {
    const imagePart = await fileToGenerativePart(imageFile);
    parts.push(imagePart);
  }

  // 3. Add Video Part
  // Note: For this client-side demo, we use inline data for short videos (< 20MB approx). 
  // Larger videos would require the File API upload (server-side flow usually).
  if (videoFile) {
    const videoPart = await fileToGenerativePart(videoFile);
    parts.push(videoPart);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            synthesisSummary: {
              type: Type.STRING,
              description: "A one-paragraph summary of how multimodal inputs were fused."
            },
            hypotheses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  diagnosis: { type: Type.STRING },
                  confidence: { type: Type.NUMBER, description: "Confidence score 0-100" },
                  supportingEvidence: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "List of evidence citing the source (e.g., 'Image: ...', 'Text: ...')"
                  },
                  contradictoryEvidence: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["diagnosis", "confidence", "supportingEvidence", "contradictoryEvidence"]
              }
            },
            nextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 actionable recommendations"
            }
          },
          required: ["synthesisSummary", "hypotheses", "nextSteps"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) throw new Error("No response from AI");

    return JSON.parse(responseText) as AnalysisResult;

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to analyze data.");
  }
};