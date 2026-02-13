import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBusinessAdvice = async (query: string, language: 'EN' | 'BN', contextData: string) => {
  try {
    const modelId = 'gemini-3-flash-preview';
    
    const sysInstruction = language === 'BN' 
      ? `আপনি একজন অভিজ্ঞ ব্যবসায়িক পরামর্শদাতা। আপনি ছোট দোকানদারদের তাদের ব্যবসা বাড়াতে, বাকি আদায় করতে এবং গ্রাহকের সম্পর্ক উন্নত করতে সাহায্য করেন। উত্তরগুলি সংক্ষিপ্ত এবং বাংলায় দিন।`
      : `You are an experienced business consultant. You help small shopkeepers grow their business, collect dues, and improve customer relations. Keep answers concise and practical.`;

    const prompt = `
    Context about the shop:
    ${contextData}

    User Question: ${query}
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: sysInstruction,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error fetching advice:", error);
    return language === 'BN' ? "দুঃখিত, এখন পরামর্শ দেওয়া সম্ভব হচ্ছে না।" : "Sorry, I cannot provide advice right now.";
  }
};
