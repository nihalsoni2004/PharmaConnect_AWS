import RetailerChatbot from "@/components/RetailerChatbot";
import Navbar from "@/components/Navbar";

const ChatbotPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar userType="shop" />
      <div className="container mx-auto px-4 py-10 space-y-4">
        <h1 className="text-3xl font-bold">Retailer Assistant</h1>
        <p className="text-muted-foreground text-sm max-w-2xl">
          Ask about your recent orders, order status, reorder, or cart summary. The assistant uses your shop data
          first (SQL), then falls back to the configured LLM if needed.
        </p>
        <div className="border rounded-lg p-4 bg-card shadow-sm">
          <p className="text-sm text-muted-foreground mb-3">
            Use the floating "Ask Assistant" button in the corner to start chatting.
          </p>
          <div className="relative min-h-[200px]">
            <RetailerChatbot />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
