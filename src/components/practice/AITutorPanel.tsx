import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, X, Loader2, Sparkles, MessageCircle, Brain, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Problem } from "@/lib/problems";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

interface Message {
  role: 'user' | 'assistant';
  content: string;
  type?: 'hint' | 'review' | 'explain' | 'chat';
}

interface AITutorPanelProps {
  problem: Problem | any | null;
  isOpen: boolean;
  onClose: () => void;
  initialType?: 'hint' | 'review' | 'explain' | 'chat';
  initialCode?: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-tutor`;

export default function AITutorPanel({ problem, isOpen, onClose, initialType, initialCode }: AITutorPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hintsGiven, setHintsGiven] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && initialType && problem) {
      handleInitialRequest(initialType, initialCode);
    }
  }, [isOpen, initialType, problem?.slug]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleInitialRequest = async (type: 'hint' | 'review' | 'explain' | 'chat', code?: string) => {
    if (!problem) return;

    let userMessage = "";
    switch (type) {
      case 'hint':
        userMessage = "Can you give me a hint for this problem?";
        break;
      case 'review':
        userMessage = "Please review my code and give feedback.";
        break;
      case 'explain':
        userMessage = "Can you explain the optimal approach for this problem?";
        break;
      default:
        return;
    }

    setMessages([{ role: 'user', content: userMessage, type }]);
    await streamResponse(type, code || problem.starter_code);
  };

  const streamResponse = async (type: string, code: string) => {
    setIsLoading(true);

    try {
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          type,
          problem,
          code,
          hints: hintsGiven,
          conversationHistory: messages.slice(-10),
        }),
      });

      if (!resp.ok || !resp.body) {
        throw new Error('Failed to get AI response');
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      setMessages(prev => [...prev, { role: 'assistant', content: '', type: type as any }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              setMessages(prev => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1] = {
                  role: 'assistant',
                  content: assistantContent,
                  type: type as any,
                };
                return newMessages;
              });
            }
          } catch {
            // Ignore parse errors for partial JSON
          }
        }
      }

      if (type === 'hint') {
        setHintsGiven(prev => [...prev, assistantContent.slice(0, 100)]);
      }
    } catch (error) {
      console.error('AI Tutor error:', error);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: "Oops! I had trouble thinking of a response. Please try again! 🙈" }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMessage, type: 'chat' }]);
    await streamResponse('chat', userMessage);
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-card border-l border-border/50 shadow-2xl z-50 flex flex-col"
    >
      {/* Header */}
      <div className="p-4 border-b border-border/50 flex items-center justify-between bg-gradient-to-r from-primary/10 to-accent/10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/20">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">AI Tutor</h3>
            <p className="text-xs text-muted-foreground">Your friendly coding assistant</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Quick Actions */}
      {messages.length === 0 && (
        <div className="p-4 space-y-2">
          <p className="text-sm text-muted-foreground mb-3">What would you like help with?</p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="justify-start gap-2 h-auto py-3"
              onClick={() => handleInitialRequest('hint')}
            >
              <Sparkles className="w-4 h-4 text-yellow-500" />
              <div className="text-left">
                <div className="font-medium text-xs">Get a Hint</div>
                <div className="text-xs text-muted-foreground">Gentle guidance</div>
              </div>
            </Button>
            <Button
              variant="outline"
              className="justify-start gap-2 h-auto py-3"
              onClick={() => handleInitialRequest('explain')}
            >
              <BookOpen className="w-4 h-4 text-blue-500" />
              <div className="text-left">
                <div className="font-medium text-xs">Explain Solution</div>
                <div className="text-xs text-muted-foreground">Learn the approach</div>
              </div>
            </Button>
          </div>
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-3",
                  message.role === 'user' && "flex-row-reverse"
                )}
              >
                <div className={cn(
                  "p-2 rounded-full h-fit",
                  message.role === 'assistant' ? "bg-primary/20" : "bg-secondary"
                )}>
                  {message.role === 'assistant' ? (
                    <Bot className="w-4 h-4 text-primary" />
                  ) : (
                    <MessageCircle className="w-4 h-4 text-foreground" />
                  )}
                </div>
                <div className={cn(
                  "max-w-[80%] p-3 rounded-lg",
                  message.role === 'assistant' 
                    ? "bg-secondary/50" 
                    : "bg-primary/20"
                )}>
                  <div className="prose prose-sm prose-invert max-w-none">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="p-2 rounded-full bg-primary/20">
                <Bot className="w-4 h-4 text-primary" />
              </div>
              <div className="bg-secondary/50 p-3 rounded-lg">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
              </div>
            </motion.div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-border/50">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask me anything..."
            disabled={isLoading}
            className="bg-secondary/50"
          />
          <Button 
            onClick={handleSend} 
            disabled={isLoading || !input.trim()}
            className="gradient-primary"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
