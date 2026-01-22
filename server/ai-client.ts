import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GOOGLE_API_KEY) {
  throw new Error(
    "GOOGLE_API_KEY must be set. Get your free key from https://aistudio.google.com"
  );
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

export const getGeminiModel = () => {
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
};

export { genAI };
