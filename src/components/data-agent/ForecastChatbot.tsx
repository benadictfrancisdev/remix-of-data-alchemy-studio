import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Send, Loader2, Bot, User, Sparkles } from "lucide-react";
import { answerQuestion } from "@/lib/aiAssist";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ForecastChatbotProps {
  forecastResult?: Record<string, unknown> | null;
  datasetName: string;
  targetColumn: string;
  columns: string[];
  data?: Record<string, unknown>[];
}

const SUGGESTED_QUESTIONS = [
  "What trends stand out?",
  "What risks should I watch?",
  "Which values are unusual?",
  "Summarise the key findings",
];

const ForecastChatbot = ({ forecastResult, datasetName, targetColumn, columns, data = [] }: ForecastChatbotProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (question: string) => {
    if (!question.trim() || loading) return;
    const userMsg: Message = { role: "user", content: question.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // The shared AI service words or plans the answer; every figure is calculated in the browser.
      const answered = await answerQuestion(userMsg.content, data, columns);
      setMessages(prev => [...prev, { role: "assistant", content: answered.text }]);
    } catch (err: any) {
      console.error("Forecast chat error:", err);
      toast.error("That question could not be answered. Try again.");
      setMessages(prev => [...prev, { role: "assistant", content: "That question could not be answered. Try again, or name a column from your data." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="gap-1.5"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">Ask about forecast</span>
      </Button>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Forecast Assistant
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[10px]">1 credit/msg</Badge>
            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setIsOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Messages */}
        <div ref={scrollRef} className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {messages.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">
              Ask questions about your forecast results
            </p>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && <Bot className="w-4 h-4 text-primary shrink-0 mt-1" />}
              <div className={`text-xs rounded-lg px-3 py-2 max-w-[85%] ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground"
              } whitespace-pre-wrap`}>
                {msg.content}
              </div>
              {msg.role === "user" && <User className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />}
            </div>
          ))}
          {loading && (
            <div className="flex gap-2">
              <Bot className="w-4 h-4 text-primary shrink-0 mt-1" />
              <div className="bg-muted rounded-lg px-3 py-2">
                <Loader2 className="w-3 h-3 animate-spin" />
              </div>
            </div>
          )}
        </div>

        {/* Suggestions */}
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <Button
                key={q}
                variant="outline"
                size="sm"
                className="text-[10px] h-6 px-2"
                onClick={() => sendMessage(q)}
                disabled={loading}
              >
                {q}
              </Button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about predictions..."
            className="text-xs h-8"
            onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
            disabled={loading}
          />
          <Button size="sm" className="h-8 w-8 p-0" onClick={() => sendMessage(input)} disabled={loading || !input.trim()}>
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ForecastChatbot;
