import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Send, ShoppingCart, Package, RotateCcw, HelpCircle, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { sendRetailerChatMessage } from "@/Services/geminiService";
import { handleRetailerQueryRuleBased } from "@/Services/chatbotRuleService";
import geminiConfig, { isGeminiConfigured } from "@/config/geminiConfig";
import Navbar from "@/components/Navbar";
import { useCart } from "@/contexts/CartContext";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
}

const quickActions = [
  { icon: ShoppingCart, label: "What's in my cart?", query: "What is in my cart right now?" },
  { icon: Package, label: "Show recent orders", query: "List my last 5 orders" },
  { icon: Package, label: "Last order status", query: "What is the status of my last order?" },
  { icon: RotateCcw, label: "Help me reorder", query: "Reorder my previous order" },
];

const ShopChatbotPage = () => {
  const navigate = useNavigate();
  const { cartItems, shopInfo } = useCart();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: "welcome",
    role: "bot",
    text: `👋 Hello ${shopInfo?.shopName || "there"}! I'm your PharmaConnect shopping assistant. I can help you with:\n\n• Checking your cart\n• Viewing recent orders\n• Order status updates\n• Reordering items\n\nWhat would you like to know?`,
  }]);
  const [loading, setLoading] = useState(false);

  const sessionId = useMemo(() => {
    const existing = localStorage.getItem("retailer-chat-session");
    if (existing) return existing;
    const generated = crypto.randomUUID();
    localStorage.setItem("retailer-chat-session", generated);
    return generated;
  }, []);

  const shopId = shopInfo?.id || "";

  const pushMessage = (role: "user" | "bot", text: string) => {
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role, text }]);
  };

  const handleSend = async (value?: string) => {
    const text = (value ?? input).trim();
    if (!text) return;
    setInput("");
    pushMessage("user", text);
    setLoading(true);

    try {
      let replies: string[] = [];

      if (!shopId) {
        replies = ["Please sign in so I can look up your shop data."];
        replies.forEach((reply) => pushMessage("bot", reply));
        setLoading(false);
        return;
      }

      // Prepare context data for Gemini
      let contextData = "";
      
      // Check if asking about cart - use CartContext directly
      const q = text.toLowerCase();
      if (/cart|basket/.test(q)) {
        if (!cartItems || cartItems.length === 0) {
          contextData = "CART_DATA: Cart is empty";
        } else {
          contextData = `CART_DATA: ${cartItems.length} items in cart:\n` + 
            cartItems.map((it) => {
              const price = Number(it.price) || 0;
              return `- ${it.medicineName} (${it.variant || ""}) x${it.quantity} @ ₹${price.toFixed(2)}`;
            }).join("\n");
        }
      }

      // Try rule-based first for orders (since backend might be down)
      const rule = await handleRetailerQueryRuleBased(text, shopId);
      if (rule.messages?.length) {
        contextData += "\nORDER_DATA: " + rule.messages.join("\n");
      }

      // Use Gemini with context to generate natural response
      if (isGeminiConfigured) {
        const enhancedText = contextData 
          ? `${text}\n\n[Available Context]:\n${contextData}` 
          : text;
          
        const response = await sendRetailerChatMessage({
          text: enhancedText,
          shopId,
          shopName: shopInfo?.shopName,
          conversationHistory: messages.slice(-4).map(m => ({
            role: m.role === "user" ? "user" : "model",
            content: m.text
          }))
        });
        replies = response.message ? [response.message] : [];
      }

      if (!replies.length) {
        replies = ["I could not fetch that right now. Please try again."];
      }
      replies.forEach((reply) => pushMessage("bot", reply));
    } catch (err: any) {
      const msg = err?.message || "Unable to reach the chat service.";
      pushMessage("bot", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar userType="shop" />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <MessageCircle className="h-8 w-8 text-blue-600" />
                <h1 className="text-3xl font-bold">Shopping Assistant</h1>
              </div>
              <p className="text-muted-foreground text-sm mt-1">Ask me anything about your cart and orders</p>
            </div>
          </div>
          {isGeminiConfigured && (
            <Badge variant="secondary" className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Powered by Gemini AI
            </Badge>
          )}
        </div>

        <div className="grid gap-6">
          <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50">
            <h3 className="font-semibold mb-4 text-gray-700">Quick Actions:</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(action.query)}
                  className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 transition-all"
                >
                  <action.icon className="h-6 w-6 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">{action.label}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-6 min-h-[500px] flex flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto mb-4" style={{ maxHeight: "500px" }}>
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`rounded-2xl px-4 py-3 max-w-[80%] ${m.role === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"}`}>
                    <div className="whitespace-pre-line text-sm">{m.text}</div>
                    {m.role === "bot" && (
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-4 border-t">
              <Input
                placeholder="Ask about your orders..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                className="flex-1"
              />
              <Button size="icon" onClick={() => handleSend()} disabled={loading || !input.trim()} className="bg-blue-600 hover:bg-blue-700">
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {`SQL rule-based first${isGeminiConfigured ? `, then Gemini (${geminiConfig.modelId})` : ""}.`}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ShopChatbotPage;
