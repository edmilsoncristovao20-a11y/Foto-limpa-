
import { GoogleGenAI } from "@google/genai";
import { AspectRatio, ImageSize } from "../types";

export const generateRealisticImage = async (
  prompt: string,
  aspectRatio: AspectRatio = "9:16",
  imageSize: ImageSize = "1K",
  base64Image?: string // Imagem opcional para referência
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  try {
    const parts: any[] = [{ text: prompt }];

    if (base64Image) {
      // Remover o prefixo data:image/...;base64, se existir
      const base64Data = base64Image.split(',')[1] || base64Image;
      parts.unshift({
        inlineData: {
          data: base64Data,
          mimeType: "image/png" // Assumindo PNG/JPEG como padrão
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("Nenhuma imagem foi gerada pelo modelo.");
  } catch (error: any) {
    if (error?.message?.includes("Requested entity was not found")) {
      throw new Error("RE_AUTH_REQUIRED");
    }
    console.error("Erro na geração:", error);
    throw error;
  }
};
