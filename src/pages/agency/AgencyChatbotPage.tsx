import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Send, Package, TrendingUp, AlertCircle, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { sendRetailerMessageGemini } from "@/Services/geminiService";
import { handleAgencyQueryRuleBased } from "@/Services/chatbotAgencyRuleService";
import geminiConfig, { isGeminiConfigured } from "@/config/geminiConfig";
import Navbar from "@/components/Navbar";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
}

const quickActions = [
  { icon: Package, label: "Show recent orders", query: "Show recent orders" },
  { icon: TrendingUp, label: "List my inventory", query: "List my inventory" },
  { icon: AlertCircle, label: "Show low stock items", query: "Show low stock items" },
  { icon: Package, label: "How many medicines?", query: "How many medicines do I have?" },
];

const AgencyChatbotPage = () => {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: "welcome",
    role: "bot",
    text: "👋 Hello! I'm your PharmaConnect agency assistant. I can help you with:\n\n• Viewing recent orders\n• Checking inventory status\n• Finding low stock items\n• Order status updates\n\nWhat would you like to know?",
  }]);
  const [loading, setLoading] = useState(false);

  const sessionId = useMemo(() => {
    const existing = localStorage.getItem("agency-chat-session");
    if (existing) return existing;
    const generated = crypto.randomUUID();
    localStorage.setItem("agency-chat-session", generated);
    return generated;
  }, []);

  const agencyId = useMemo(() => {
    try {
      const profileRaw = localStorage.getItem("agencyProfile");
      const profile = profileRaw ? JSON.parse(profileRaw) : {};
      return profile?.id || profile?.agencyId || "";
    } catch {
      return "";
    }
  }, []);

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

      if (!agencyId) {
        replies = ["Please sign in so I can look up your agency data."];
        replies.forEach((reply) => pushMessage("bot", reply));
        setLoading(false);
        return;
      }

      // Get context data from rule-based system
      const rule = await handleAgencyQueryRuleBased(text, agencyId);
      let contextData = "";
      
      if (rule.messages?.length) {
        contextData = "DATA_CONTEXT:\n" + rule.messages.join("\n");
      }

      // Use Gemini with context to generate natural, conversational response
      if (isGeminiConfigured) {
        const enhancedText = contextData 
          ? `${text}\n\n[Available Data]:\n${contextData}\n\nPlease answer the user's question naturally using this data.` 
          : text;
          
        const response = await sendRetailerMessageGemini({ 
          text: enhancedText, 
          sessionId, 
          shopId: agencyId 
        });
        replies = response.messages?.length ? response.messages : [];
      } else if (rule.messages?.length) {
        // Fallback to rule-based if Gemini not configured
        replies = rule.messages;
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <Navbar userType="agency" />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <MessageCircle className="h-8 w-8 text-blue-600" />
                <h1 className="text-3xl font-bold">Inventory Assistant</h1>
              </div>
              <p className="text-muted-foreground text-sm mt-1">Ask me anything about inventory and orders</p>
            </div>
          </div>
          {isGeminiConfigured && (
            <Badge variant="secondary" className="flex items-center gap-2 px-3 py-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Powered by Gemini AI
            </Badge>
          )}
        </div>

        <div className="grid gap-6">
          <Card className="p-6 bg-gradient-to-r from-blue-50 to-slate-50 shadow-sm">
            <h3 className="font-semibold mb-4 text-gray-700">Quick Actions:</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(action.query)}
                  className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 transition-all hover:shadow-md"
                >
                  <action.icon className="h-6 w-6 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">{action.label}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-6 min-h-[500px] flex flex-col shadow-sm">
            <div className="flex-1 space-y-4 overflow-y-auto mb-4" style={{ maxHeight: "500px" }}>
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`rounded-2xl px-4 py-3 max-w-[80%] shadow-sm ${m.role === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"}`}>
                    <div className="whitespace-pre-line text-sm">{m.text}</div>
                    {m.role === "bot" && (
                      <div className="text-xs text-gray-500 mt-2">
                        {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl px-4 py-3 shadow-sm">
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
                placeholder="Ask about inventory or orders..."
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
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AgencyChatbotPage;
