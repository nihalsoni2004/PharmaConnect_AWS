const bedrockConfig = {
  modelId: import.meta.env.VITE_BEDROCK_MODEL_ID || "",
  region: import.meta.env.VITE_BEDROCK_REGION || "us-east-1",
};

export const isBedrockConfigured = Boolean(
  bedrockConfig.modelId && bedrockConfig.region
);

export default bedrockConfig;
