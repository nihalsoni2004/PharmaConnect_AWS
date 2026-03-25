import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { fetchAuthSession } from "aws-amplify/auth";
import bedrockConfig, { isBedrockConfigured } from "@/config/bedrockConfig";

let cachedClient: BedrockRuntimeClient | null = null;

const getClient = async () => {
  if (cachedClient) return cachedClient;

  if (!isBedrockConfigured) {
    throw new Error("Bedrock is not configured. Set VITE_BEDROCK_* in .env");
  }

  const session = await fetchAuthSession();
  const credentials = session?.credentials;

  if (!credentials) {
    throw new Error("No AWS credentials found. Please sign in first.");
  }

  cachedClient = new BedrockRuntimeClient({
    region: bedrockConfig.region,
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

export const sendRetailerMessageBedrock = async ({ text, sessionId, shopId }: RetailerMessageInput) => {
  const client = await getClient();

  const systemPrompt = [
    "You are a concise retailer order assistant for PharmaConnect.",
    "Capabilities: list recent orders, order status, reorder last order, cart summary, medicine search, FAQs.",
    `User shopId: ${shopId || "unknown"}. Only show data for this shop.`,
    "Respond with short, actionable answers.",
  ].join(" \n");

  const command = new ConverseCommand({
    modelId: bedrockConfig.modelId,
    messages: [
      {
        role: "user",
        content: [{ text }],
      },
    ],
    system: [{ text: systemPrompt }],
    inferenceConfig: {
      maxTokens: 250,
      temperature: 0.3,
    },
  });

  const response = await client.send(command);
  const reply = response.output?.message?.content
    ?.map((c) => c.text)
    .filter(Boolean)
    .join("\n")
    .trim();

  return {
    messages: reply ? [reply] : [],
  };
};
