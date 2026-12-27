import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Brain,
  X,
  Send,
  Loader2,
  MessageSquare,
  Sparkles,
  Trash2,
  Minimize2,
  Maximize2,
} from "lucide-react";
import { toast } from "sonner";
import { subscribeDatasets, getDatasetVersion, getActiveDataset, getDatasetOwner } from "@/lib/datasetLibrary";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface DataContext {
  datasetName?: string;
  columns?: string[];
  rowCount?: number;
  sampleData?: Record<string, unknown>[];
}

import { auth } from "@/lib/firebase";
import { reportIfPlanLimit } from "@/lib/planLimits";
const SPACEBOT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/spacebot`;

const SpaceAgentWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scopeRef = useRef("");
  const requestRef = useRef<AbortController | null>(null);
  useEffect(() => {
    const reset = () => {
      const current = getActiveDataset();
      const key = `${getDatasetOwner()}:${current ? getDatasetVersion(current) : "empty"}`;
      if (scopeRef.current !== key) {
        scopeRef.current = key;
        requestRef.current?.abort();
        setMessages([]); setInput(""); setIsLoading(false);
      }
    };
    reset();
    const unsubscribe = subscribeDatasets(reset);
    return () => { unsubscribe(); requestRef.current?.abort(); };
  }, []);

  // Try to load data context from sessionStorage (set by DataAgent page)
  const getDataContext = (): DataContext | null => {
    try {
      const ctx = sessionStorage.getItem("spacebot-data-context");
      return ctx ? JSON.parse(ctx) : null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const streamChat = useCallback(
    async (userMessages: { role: string; content: string }[]) => {
      const dataContext = getDataContext();
      const controller = new AbortController();
      requestRef.current = controller;
      // Signed-in accounts are identified by their verified token so replies count against their plan.
      const idToken = await auth.currentUser?.getIdToken().catch(() => null);
      const resp = await fetch(SPACEBOT_URL, {
        signal: controller.signal,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${idToken ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: userMessages, dataContext }),
      });

      if (resp.status === 429) {
        toast.error("Rate limit exceeded. Please wait and try again.");
        return;
      }
      if (resp.status === 401) {
        toast.error("Sign in to chat with SpaceAgent.");
        return;
      }
      if (resp.status === 402) {
        if (reportIfPlanLimit(await resp.clone().json().catch(() => null))) return;
        toast.error("AI credits exhausted. Please add credits to continue.");
        return;
      }
      if (!resp.ok || !resp.body) {
        toast.error("SpaceAgent is temporarily unavailable.");
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let assistantSoFar = "";
      const assistantId = `msg-${Date.now()}-assistant`;
      let streamDone = false;

      // Add empty assistant message
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "", timestamp: new Date() },
      ]);

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantSoFar += content;
              const snapshot = assistantSoFar;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: snapshot } : m
                )
              );
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Flush remaining
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantSoFar += content;
              const snapshot = assistantSoFar;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: snapshot } : m
                )
              );
            }
          } catch {
            /* ignore */
          }
        }
      }
    },
    []
  );

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}-user`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const history = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      await streamChat(history);
    } catch (err) {
      console.error("SpaceAgent error:", err);
      toast.error("Failed to get response from SpaceAgent.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  if (!isOpen) {
    return (
      <Button
        type="button"
        size="icon"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full group"
        aria-label="Open SpaceAgent"
      >
        <Brain className="w-6 h-6 group-hover:hidden" />
        <MessageSquare className="w-6 h-6 hidden group-hover:block" />
      </Button>
    );
  }

  const widgetSize = isExpanded
    ? "fixed inset-4 sm:inset-8 z-50"
    : "fixed bottom-3 left-3 right-3 sm:bottom-6 sm:left-auto sm:right-6 z-50 h-[560px] max-h-[80vh] sm:w-[380px]";

  return (
    <div className={`${widgetSize} rounded-2xl border border-border bg-background shadow-2xl shadow-black/20 flex flex-col overflow-hidden`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Brain className="w-4.5 h-4.5 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">SpaceAgent</h3>
            <p className="text-[10px] text-muted-foreground">AI Data Assistant</p>
          </div>
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse ml-1" />
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <Button size="icon" variant="ghost" className="min-h-11 min-w-11" onClick={clearChat} aria-label="Clear chat">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            size="icon"
            variant="ghost"
            className="min-h-11 min-w-11"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? "Restore assistant window" : "Expand assistant window"}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </Button>
          <Button size="icon" variant="ghost" className="min-h-11 min-w-11" onClick={() => setIsOpen(false)} aria-label="Close SpaceAgent">
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-3" ref={scrollRef as any}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h4 className="text-base font-semibold text-foreground mb-2">Hey! I'm SpaceAgent</h4>
            <p className="text-sm text-muted-foreground mb-6 max-w-[260px]">
              Ask me anything about your data. I can analyze trends, find anomalies, and suggest automated actions.
            </p>
            <div className="space-y-2 w-full max-w-[280px]">
              {[
                "What's my best-selling product?",
                "Show me revenue trends",
                "Find anomalies in my data",
                "Compare last two quarters",
              ].map((q) => (
                <Button
                  type="button"
                  variant="outline"
                  key={q}
                  onClick={() => {
                    setInput(q);
                    setTimeout(() => textareaRef.current?.focus(), 50);
                  }}
                  className="w-full h-auto justify-start whitespace-normal text-left px-3 py-2 text-xs text-muted-foreground hover:border-primary/30 hover:text-foreground"
                >
                  {q}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted border border-border rounded-bl-sm"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-1.5 mb-1">
                      <Brain className="w-3 h-3 text-primary" />
                      <span className="text-[10px] font-medium text-primary">SpaceAgent</span>
                    </div>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  {msg.role === "assistant" && !msg.content && isLoading && (
                    <div className="flex items-center gap-1.5 py-1">
                      <Loader2 className="w-3 h-3 animate-spin text-primary" />
                      <span className="text-xs text-muted-foreground">Thinking...</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Input */}
      <div className="px-3 py-3 border-t border-border bg-card">
        <div className="flex items-end gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask SpaceAgent anything..."
            className="min-h-[40px] max-h-[100px] resize-none text-sm rounded-xl border-border bg-background"
            rows={1}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            aria-label={isLoading ? "Sending message" : "Send message"}
            className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground flex-shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SpaceAgentWidget;
