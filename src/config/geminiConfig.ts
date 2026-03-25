const geminiConfig = {
  apiKey: import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyDChK5g1RyVNiudRVwJWCD-8ZQm2USr1sQ",
  modelId: import.meta.env.VITE_GEMINI_MODEL_ID || "gemini-2.5-flash",
};

export const isGeminiConfigured = Boolean(geminiConfig.apiKey && geminiConfig.modelId);

export default geminiConfig;
