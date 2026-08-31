import { useState, useRef, useEffect, useCallback } from "react";
import { MessageCircle, X, Send, Mic, MicOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { chatService, ChatHistoryMessage } from "@/services/api";

interface Message {
  id: string;
  text: string;
  textKey?: string;
  sender: "user" | "bot";
  timestamp: string;
}

const STORAGE_KEY = "krushi-chat-history";
const MAX_STORED = 100;
const MAX_HISTORY_CONTEXT = 20; // Send last N messages as context to Gemini

const welcomeMessage: Message = {
  id: "welcome",
  text: "Hi! I'm KrushiBot 🌾 How can I help you today?",
  textKey: "chat.welcome",
  sender: "bot",
  timestamp: new Date().toISOString(),
};

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

function loadMessages(): Message[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Message[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch { }
  return [welcomeMessage];
}

function saveMessages(msgs: Message[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs.slice(-MAX_STORED)));
  } catch { }
}

// Map app language to BCP-47 speech recognition locale
function getSpeechLang(appLang: string): string {
  const langMap: Record<string, string> = {
    hi: "hi-IN",
    en: "en-IN",
  };
  return langMap[appLang] || "en-IN";
}

export const ChatBot = () => {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Persist messages
  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isBotTyping]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isBotTyping) return;
      const userMsg: Message = {
        id: generateId(),
        text: text.trim(),
        sender: "user",
        timestamp: new Date().toISOString(),
      };

      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      setInput("");
      setIsBotTyping(true);

      try {
        // Build history for Gemini context (exclude welcome message's textKey-only entries)
        const historyForApi: ChatHistoryMessage[] = updatedMessages
          .filter((m) => m.text || m.sender === "user") // include all user msgs and bot msgs with text
          .slice(-MAX_HISTORY_CONTEXT)
          .map((m) => ({
            role: m.sender === "user" ? ("user" as const) : ("bot" as const),
            text: m.text || t(m.textKey || ""),
          }));

        const response = await chatService.sendMessage(text.trim(), historyForApi);
        const botReply = response.data.reply;

        const botMsg: Message = {
          id: generateId(),
          text: botReply,
          sender: "bot",
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, botMsg]);
      } catch (error) {
        console.error("Chat API error:", error);
        const errorMsg: Message = {
          id: generateId(),
          text: "Sorry, I couldn't reach the server. Please try again later. 🌾",
          sender: "bot",
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsBotTyping(false);
      }
    },
    [isBotTyping, messages, t]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const toggleVoice = () => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = getSpeechLang(language);
    recognition.interimResults = true;
    recognition.continuous = false;
    recognitionRef.current = recognition;

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join("");
      setInput(transcript);
      // Do NOT auto-send — let the user review and press Enter
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
    setIsListening(true);
  };

  const speakMessage = (msg: Message) => {
    if (speakingId === msg.id) {
      speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    speechSynthesis.cancel();
    const textToSpeak = msg.textKey ? t(msg.textKey) : msg.text;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = getSpeechLang(language);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    speechSynthesis.speak(utterance);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 rounded-full p-3 sm:p-4 shadow-lg transition-all duration-300 hover:scale-110",
          "bg-primary text-primary-foreground",
          open && "rotate-90"
        )}
        aria-label="Toggle chat"
      >
        {open ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-[4.5rem] sm:bottom-24 right-2 sm:right-6 left-2 sm:left-auto z-50 sm:w-[380px] rounded-2xl border border-border bg-card shadow-xl flex flex-col animate-fade-in overflow-hidden"
          style={{ height: "min(480px, calc(100vh - 120px))" }}
        >
          {/* Header */}
          <div className="bg-primary px-4 py-3 flex items-center gap-3">
            <div className="bg-primary-foreground/20 rounded-full p-1.5">
              <MessageCircle className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-primary-foreground">{t("chat.name")}</p>
              <p className="text-xs text-primary-foreground/70">{t("chat.subtitle")}</p>
            </div>
            <button
              onClick={() => {
                setMessages([welcomeMessage]);
                localStorage.removeItem(STORAGE_KEY);
              }}
              className="text-xs text-primary-foreground/70 hover:text-primary-foreground transition-colors px-2 py-1 rounded hover:bg-primary-foreground/10"
              aria-label={t("chat.clear")}
            >
              {t("chat.clear")}
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3">
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col gap-1 max-w-[85%]",
                    msg.sender === "user" ? "ml-auto items-end" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-secondary text-secondary-foreground rounded-bl-md"
                    )}
                  >
                    {msg.textKey ? t(msg.textKey) : msg.text}
                  </div>
                  <button
                    onClick={() => speakMessage(msg)}
                    className={cn(
                      "p-1 rounded-full transition-colors",
                      speakingId === msg.id
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    aria-label="Read aloud"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {isBotTyping && (
                <div className="flex items-start max-w-[85%]">
                  <div className="rounded-2xl rounded-bl-md bg-secondary text-secondary-foreground px-3.5 py-2 text-sm">
                    <span className="inline-flex gap-1">
                      <span className="animate-bounce" style={{ animationDelay: "0ms" }}>•</span>
                      <span className="animate-bounce" style={{ animationDelay: "150ms" }}>•</span>
                      <span className="animate-bounce" style={{ animationDelay: "300ms" }}>•</span>
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-border p-3 flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant={isListening ? "destructive" : "ghost"}
              className="shrink-0 h-9 w-9"
              onClick={toggleVoice}
              aria-label="Voice input"
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chat.placeholder")}
              className="h-9 text-sm"
            />
            <Button type="submit" size="icon" className="shrink-0 h-9 w-9" disabled={!input.trim() || isBotTyping}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
};
