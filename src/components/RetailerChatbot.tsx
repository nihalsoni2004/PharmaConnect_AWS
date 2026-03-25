import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const RetailerChatbot = () => {
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Button
        onClick={() => navigate('/shop/chatbot')}
        size="lg"
        className="rounded-full shadow-lg bg-blue-600 hover:bg-blue-700 text-white px-6 py-6 flex items-center gap-2"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="font-medium">Shopping Assistant</span>
      </Button>
    </div>
  );
};

export default RetailerChatbot;
