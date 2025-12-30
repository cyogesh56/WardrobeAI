
import { GoogleGenAI, Type } from "@google/genai";
import { ClothingCategory, ClothingItem, UserProfile, WeatherType, OutfitStyle } from "../types";

const getClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const GeminiService = {
  analyzeClothing: async (base64Image: string): Promise<{ category: ClothingCategory; description: string; tags: string[] }> => {
    const ai = getClient();
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
          { text: "Analyze this clothing item. Identify the Category (Top, Bottom, Shoes, Outerwear, Accessory, Dress, Other), a short Description (max 10 words), and 3-5 technical Tags (color, fabric, style)." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: Object.values(ClothingCategory) },
            description: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    if (response.text) {
        try {
            return JSON.parse(response.text);
        } catch (e) {
            console.error("Failed to parse AI response", e);
            throw new Error("Invalid AI response format");
        }
    }
    throw new Error("Failed to analyze image");
  },

  virtualTryOn: async (personImageBase64: string, clothingItemsBase64: string[]): Promise<string> => {
    const ai = getClient();
    const cleanPerson = personImageBase64.split(',')[1] || personImageBase64;
    
    // Construct parts array
    const parts: any[] = [];
    
    // Image 0: User
    parts.push({ inlineData: { mimeType: "image/jpeg", data: cleanPerson } });
    
    // Images 1..N: Clothing
    clothingItemsBase64.forEach(img => {
        const cleanParams = img.split(',')[1] || img;
        parts.push({ inlineData: { mimeType: "image/jpeg", data: cleanParams } });
    });

    const itemCount = clothingItemsBase64.length;
    const prompt = `
        The first image (Image 0) is the User. 
        The next ${itemCount} images (Images 1 to ${itemCount}) are clothing items they want to try on.
        
        Task: Generate a highly realistic "Virtual Try-On" photo.
        Instructions:
        1. Keep the User's face, body pose, skin tone, and background EXACTLY the same as Image 0.
        2. DRESS the User in ALL the provided clothing items simultaneously. Layer them correctly (e.g., Jacket over Shirt, Shoes on feet).
        3. Adjust the fit of the clothing to match the User's body shape naturally.
        4. Output ONLY the final image.
    `;

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: { parts }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    throw new Error("Failed to generate try-on image.");
  },

  generateOutfit: async (
    closet: ClothingItem[], 
    profile: UserProfile, 
    weather: WeatherType, 
    style: OutfitStyle
  ): Promise<{ selectedItemIds: string[], explanation: string }> => {
    const ai = getClient();
    const closetSummary = closet.map(c => ({ id: c.id, category: c.category, desc: c.description }));

    const prompt = `
      Act as a STRICT, REALISTIC fashion stylist. Do NOT be a people pleaser.
      
      User: ${profile.gender}, Body: ${profile.bodyType.join(', ')}, Height: ${profile.height}.
      Conditions: Weather: ${weather} (CRITICAL: ensure thermal comfort), Occasion: ${style}.
      
      Closet: ${JSON.stringify(closetSummary)}

      Task: Select the best outfit.
      Constraint 1: If the user has no items suitable for the weather (e.g. shorts in Snow), select the best available but COMPLAIN in the explanation.
      Constraint 2: Be blunt about why these items work or don't work together.
      
      Return JSON with selectedItemIds and a "critique" (explanation).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            selectedItemIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            explanation: { type: Type.STRING }
          }
        }
      }
    });

    if (response.text) return JSON.parse(response.text);
    throw new Error("Failed to generate outfit");
  },

  checkCompatibility: async (
    items: ClothingItem[],
    weather: WeatherType,
    style: OutfitStyle
  ): Promise<{ compatible: boolean, advice: string }> => {
      const ai = getClient();
      const parts: any[] = [];
      items.forEach(item => {
          parts.push({
              inlineData: { mimeType: "image/jpeg", data: item.imageBase64.split(',')[1] || item.imageBase64 }
          });
      });

      const prompt = `
        Context: Weather is ${weather}, Occasion is ${style}.
        
        Analyze the clothing images. 
        1. Are they color/style compatible?
        2. Are they appropriate for the weather? (e.g. Sandals in Snow is NOT compatible).
        
        Be CRITICAL. If they clash or are bad for the weather, say so.
        Return boolean compatible and a blunt advice string.
      `;

      parts.push({ text: prompt });

      const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: { parts },
          config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    compatible: { type: Type.BOOLEAN },
                    advice: { type: Type.STRING }
                }
            }
          }
      });

      if (response.text) return JSON.parse(response.text);
      throw new Error("Failed to check compatibility");
  }
};
