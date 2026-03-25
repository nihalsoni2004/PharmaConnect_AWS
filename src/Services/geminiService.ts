import { GoogleGenerativeAI } from "@google/generative-ai";
import geminiConfig, { isGeminiConfigured } from "@/config/geminiConfig";

interface RetailerMessageInput {
  text: string;
  sessionId: string;
  shopId?: string;
}

let cachedClient: GoogleGenerativeAI | null = null;

const getModel = () => {
  if (!isGeminiConfigured) {
    throw new Error("Gemini is not configured. Set VITE_GEMINI_API_KEY and VITE_GEMINI_MODEL_ID.");
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenerativeAI(geminiConfig.apiKey);
  }
  return cachedClient.getGenerativeModel({ model: geminiConfig.modelId });
};

export const sendRetailerMessageGemini = async ({ text, sessionId, shopId }: RetailerMessageInput) => {
  const model = getModel();

  const system = [
    "You are a helpful shopping assistant for PharmaConnect, a B2B pharmaceutical marketplace.",
    "Your role: Help retailers with their orders, cart, and medicine inquiries.",
    `Current shop ID: ${shopId || "unknown"}`,
    "",
    "Guidelines:",
    "- Be conversational and friendly, like talking to a colleague",
    "- Answer questions naturally based on the context provided",
    "- If asked about cart/orders/inventory, use the data provided in the user's message context",
    "- Keep responses concise but informative",
    "- Use bullet points for lists",
    "- Include prices with ₹ symbol when mentioning products",
  ].join("\n");

  const prompt = `${system}\n\nUser (${sessionId}): ${text}`;

  const result = await model.generateContent(prompt);
  const reply = result.response?.candidates?.[0]?.content?.parts
    ?.map((p) => (p as any)?.text || "")
    .filter(Boolean)
    .join("\n")
    .trim();

  return {
    messages: reply ? [reply] : [],
  };
};

// ==================== CHATBOT WITH SQL DATA INTEGRATION ====================

interface ChatMessage {
  role: "user" | "model";
  content: string;
}

interface ChatbotInput {
  text: string;
  shopId: string;
  shopName?: string;
  conversationHistory?: ChatMessage[];
}

/**
 * Format cart data for AI context
 */
const formatCartContext = (cart: any): string => {
  if (!cart || !cart.items || cart.items.length === 0) {
    return "Current Cart: Empty";
  }

  const items = cart.items.map((item: any) => {
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 0;
    return `  - ${item.medicine_name} (${item.brand_name}${item.variant ? `, ${item.variant}` : ""}) x${quantity} @ ₹${price.toFixed(2)} = ₹${(quantity * price).toFixed(2)}`;
  }).join("\n");

  const total = cart.items.reduce((sum: number, item: any) => {
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 0;
    return sum + (quantity * price);
  }, 0);

  return `Current Cart:
- Total Items: ${cart.items.length}
- Items:
${items}
- Cart Total: ₹${total.toFixed(2)}`;
};

/**
 * Format orders data for AI context
 */
const formatOrdersContext = (orders: any[]): string => {
  if (!orders || orders.length === 0) {
    return "Previous Orders: None";
  }

  const totalCost = orders.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);
  const recentOrders = orders.slice(0, 5); // Limit to 5 most recent
  const orderSummaries = recentOrders.map((order: any) => {
    const date = order.order_date ? new Date(order.order_date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric"
    }) : "N/A";

    const totalAmount = Number(order.total_amount) || 0;
    let orderText = `  Order #${order.id}:
    - Status: ${order.status}
    - Total: ₹${totalAmount.toFixed(2)}
    - Date: ${date}
    - Agency: ${order.agency_name}`;

    if (order.items && order.items.length > 0) {
      const itemsList = order.items.slice(0, 3).map((item: any) =>
        `      • ${item.medicine_name} x${item.quantity}`
      ).join("\n");
      orderText += `\n    - Items:\n${itemsList}`;
      if (order.items.length > 3) {
        orderText += `\n      • ... and ${order.items.length - 3} more items`;
      }
    }

    return orderText;
  }).join("\n\n");

  return `Previous Orders (${orders.length} total):
- Grand Total Cost of All Orders: ₹${totalCost.toFixed(2)}
- Recent Orders Detail:
${orderSummaries}`;
};

/**
 * Send chatbot message with SQL data context
 * This function fetches cart and order data, builds context, and sends to Gemini
 */
export const sendRetailerChatMessage = async ({
  text,
  shopId,
  shopName,
  conversationHistory = []
}: ChatbotInput) => {
  const model = getModel();

  // Import RDS service functions dynamically to avoid circular dependencies
  const { getCart, getShopOrders } = await import("@/Services/rdsService");

  // Fetch SQL data
  const [cart, orders] = await Promise.all([
    getCart(shopId).catch(() => null),
    getShopOrders(shopId).catch(() => [])
  ]);

  // Build context from SQL data
  const cartContext = formatCartContext(cart);
  const ordersContext = formatOrdersContext(orders);

  // System prompt with instructions
  const systemPrompt = `You are an intelligent shopping assistant for PharmaConnect, a pharmaceutical retail platform.

Your role is to help retailers (shop owners) with their orders, cart, and shopping queries.

IMPORTANT INSTRUCTIONS:
- Answer questions based ONLY on the provided data context below
- Be helpful, concise, and professional
- Use bullet points for lists
- Include ₹ symbol for prices
- Suggest relevant actions when appropriate (e.g., "Visit the cart page to checkout")
- If asked about something not in the context, politely say you don't have that information
- For order status queries, provide the current status and any relevant details
- When listing items, be clear and organized

SHOP CONTEXT:
- Shop ID: ${shopId}
${shopName ? `- Shop Name: ${shopName}` : ""}

DATA CONTEXT:
${cartContext}

${ordersContext}`;

  // Build conversation history for context
  // Filter out the initial welcome message to avoid it being in the conversation
  const filteredHistory = conversationHistory.filter((msg, idx) => {
    if (idx === 0 && msg.role === "model") return false;
    return true;
  });

  const conversationParts = filteredHistory.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }]
  }));

  // For the first message, include the system context
  // For subsequent messages, just use the conversation history
  let chat;
  if (conversationParts.length === 0) {
    // First user message - include system context
    const fullPrompt = `${systemPrompt}\n\nUser Question: ${text}`;
    chat = model.startChat({
      history: []
    });
    const result = await chat.sendMessage(fullPrompt);
    const reply = result.response?.text()?.trim();

    return {
      message: reply || "I'm sorry, I couldn't generate a response. Please try again.",
      context: {
        cartItemCount: cart?.items?.length || 0,
        orderCount: orders?.length || 0
      }
    };
  } else {
    // Subsequent messages - use conversation history
    // Add system context to the current message
    const messageWithContext = `${systemPrompt}\n\nUser Question: ${text}`;

    chat = model.startChat({
      history: conversationParts
    });

    const result = await chat.sendMessage(messageWithContext);
    const reply = result.response?.text()?.trim();

    return {
      message: reply || "I'm sorry, I couldn't generate a response. Please try again.",
      context: {
        cartItemCount: cart?.items?.length || 0,
        orderCount: orders?.length || 0
      }
    };
  }
};
