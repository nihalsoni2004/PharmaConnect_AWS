import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Send,
    Loader2,
    Bot,
    User,
    ShoppingCart,
    Package,
    ArrowLeft,
    Sparkles,
    MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import Navbar from "@/components/Navbar";
import { useCart } from "@/contexts/CartContext";
import { sendRetailerChatMessage } from "@/Services/geminiService";
import { isGeminiConfigured } from "@/config/geminiConfig";

interface Message {
    id: string;
    role: "user" | "model";
    content: string;
    timestamp: Date;
}

const quickActions = [
    { icon: ShoppingCart, label: "What's in my cart?", query: "What items are currently in my cart?" },
    { icon: Package, label: "Show recent orders", query: "Show me my 5 most recent orders" },
    { icon: Package, label: "Last order status", query: "What is the status of my last order?" },
    { icon: MessageCircle, label: "Help me reorder", query: "I want to reorder my last purchase" },
];

const RetailerChatbotPage = () => {
    const navigate = useNavigate();
    const { shopInfo } = useCart();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const shopId = shopInfo?.id || "";
    const shopName = shopInfo?.shopName || "";

    // Check if Gemini is configured
    useEffect(() => {
        if (!isGeminiConfigured) {
            setError("Gemini API is not configured. Please add VITE_GEMINI_API_KEY to your environment.");
        }
        if (!shopId) {
            setError("Please sign in to use the chatbot.");
        }
    }, [shopId]);

    // Add welcome message
    useEffect(() => {
        if (shopId && messages.length === 0) {
            setMessages([{
                id: crypto.randomUUID(),
                role: "model",
                content: `👋 Hello${shopName ? ` ${shopName}` : ""}! I'm your PharmaConnect shopping assistant. I can help you with:\n\n• Checking your cart\n• Viewing recent orders\n• Order status updates\n• Reordering items\n\nWhat would you like to know?`,
                timestamp: new Date()
            }]);
        }
    }, [shopId, shopName, messages.length]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (queryText?: string) => {
        const text = (queryText || input).trim();
        if (!text || loading) return;

        if (!shopId) {
            setError("Please sign in to use the chatbot.");
            return;
        }

        setInput("");
        setError(null);

        // Add user message
        const userMessage: Message = {
            id: crypto.randomUUID(),
            role: "user",
            content: text,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMessage]);
        setLoading(true);

        try {
            // Build conversation history
            const conversationHistory = messages.map(msg => ({
                role: msg.role,
                content: msg.content
            }));

            // Send to Gemini with SQL context
            const response = await sendRetailerChatMessage({
                text,
                shopId,
                shopName,
                conversationHistory
            });

            // Add assistant message
            const assistantMessage: Message = {
                id: crypto.randomUUID(),
                role: "model",
                content: response.message,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, assistantMessage]);
        } catch (err: any) {
            const errorMsg = err?.message || "Failed to get response. Please try again.";
            setError(errorMsg);

            const errorMessage: Message = {
                id: crypto.randomUUID(),
                role: "model",
                content: `❌ ${errorMsg}`,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const handleQuickAction = (query: string) => {
        handleSend(query);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
            <Navbar userType="shop" />

            <div className="container mx-auto px-4 py-6 max-w-5xl">
                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate("/shop/dashboard")}
                            className="hover:bg-primary/10"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <Bot className="h-8 w-8 text-primary" />
                                Shopping Assistant
                            </h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                Ask me anything about your cart and orders
                            </p>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">Powered by Gemini AI</span>
                    </div>
                </div>

                {/* Main Chat Card */}
                <Card className="backdrop-blur-xl bg-card/80 border-primary/20 shadow-2xl overflow-hidden">
                    {/* Quick Actions */}
                    <div className="p-4 border-b bg-gradient-to-r from-primary/5 to-primary/10">
                        <p className="text-xs font-medium text-muted-foreground mb-3">Quick Actions:</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {quickActions.map((action, idx) => (
                                <Button
                                    key={idx}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleQuickAction(action.query)}
                                    disabled={loading || !shopId}
                                    className="h-auto py-3 flex flex-col items-center gap-2 hover:bg-primary/10 hover:border-primary/50 transition-all"
                                >
                                    <action.icon className="h-4 w-4" />
                                    <span className="text-xs text-center">{action.label}</span>
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Messages Area */}
                    <ScrollArea className="h-[calc(100vh-400px)] min-h-[400px]" ref={scrollRef}>
                        <div className="p-6 space-y-4">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    {message.role === "model" && (
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                            <Bot className="h-5 w-5 text-primary" />
                                        </div>
                                    )}

                                    <div
                                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted/50 backdrop-blur-sm border border-border/50"
                                            }`}
                                    >
                                        <div className="text-sm whitespace-pre-wrap break-words">
                                            {message.content}
                                        </div>
                                        <div className={`text-[10px] mt-1 ${message.role === "user" ? "text-primary-foreground/70" : "text-muted-foreground"
                                            }`}>
                                            {message.timestamp.toLocaleTimeString("en-IN", {
                                                hour: "2-digit",
                                                minute: "2-digit"
                                            })}
                                        </div>
                                    </div>

                                    {message.role === "user" && (
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                            <User className="h-5 w-5 text-primary-foreground" />
                                        </div>
                                    )}
                                </div>
                            ))}

                            {loading && (
                                <div className="flex gap-3 justify-start">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                        <Bot className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="bg-muted/50 backdrop-blur-sm border border-border/50 rounded-2xl px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                            <span className="text-sm text-muted-foreground">Thinking...</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>

                    {/* Input Area */}
                    <div className="p-4 border-t bg-gradient-to-r from-background to-primary/5">
                        {error && (
                            <div className="mb-3 text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                                {error}
                            </div>
                        )}

                        <div className="flex items-center gap-2">
                            <Input
                                placeholder="Ask about your cart, orders, or anything else..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                disabled={loading || !shopId}
                                className="flex-1 bg-background/50 backdrop-blur-sm border-primary/20 focus:border-primary/50"
                            />
                            <Button
                                size="icon"
                                onClick={() => handleSend()}
                                disabled={loading || !input.trim() || !shopId}
                                className="bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all"
                            >
                                {loading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <Send className="h-5 w-5" />
                                )}
                            </Button>
                        </div>

                        <p className="text-[10px] text-muted-foreground mt-2 text-center">
                            Responses are generated by AI based on your actual cart and order data
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default RetailerChatbotPage;
