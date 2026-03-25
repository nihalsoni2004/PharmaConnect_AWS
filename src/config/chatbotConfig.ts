const chatbotConfig = {
  botId: import.meta.env.VITE_LEX_BOT_ID || "",
  botAliasId: import.meta.env.VITE_LEX_BOT_ALIAS_ID || "",
  localeId: import.meta.env.VITE_LEX_LOCALE_ID || "en_US",
  region: import.meta.env.VITE_LEX_REGION || "ap-south-1",
};

export const isChatbotConfigured = Boolean(
  chatbotConfig.botId && chatbotConfig.botAliasId && chatbotConfig.localeId && chatbotConfig.region
);

export default chatbotConfig;
