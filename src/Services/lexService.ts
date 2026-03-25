import { LexRuntimeV2Client, RecognizeTextCommand } from "@aws-sdk/client-lex-runtime-v2";
import { fetchAuthSession } from "aws-amplify/auth";
import chatbotConfig, { isChatbotConfigured } from "@/config/chatbotConfig";

let cachedClient: LexRuntimeV2Client | null = null;

const getClient = async () => {
  if (cachedClient) return cachedClient;

  if (!isChatbotConfigured) {
    throw new Error("Lex bot is not configured. Set VITE_LEX_* values in your .env");
  }

  const session = await fetchAuthSession();
  const credentials = session?.credentials;

  if (!credentials) {
    throw new Error("No AWS credentials found. Please sign in first.");
  }

  cachedClient = new LexRuntimeV2Client({
    region: chatbotConfig.region,
    credentials: {
      accessKeyId: credentials.accessKeyId,
      secretAccessKey: credentials.secretAccessKey,
      sessionToken: credentials.sessionToken,
    },
  });

  return cachedClient;
};

interface RetailerMessageInput {
  text: string;
  sessionId: string;
  shopId?: string;
}

export const sendRetailerMessage = async ({ text, sessionId, shopId }: RetailerMessageInput) => {
  const client = await getClient();

  const command = new RecognizeTextCommand({
    botId: chatbotConfig.botId,
    botAliasId: chatbotConfig.botAliasId,
    localeId: chatbotConfig.localeId,
    sessionId,
    text,
    sessionState: shopId ? { sessionAttributes: { shopId } } : undefined,
  });

  const response = await client.send(command);

  return {
    messages: (response.messages || [])
      .map((m) => m.content || "")
      .filter(Boolean),
    sessionState: response.sessionState,
  };
};
