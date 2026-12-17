"use client";

// Floating AI Grocery Assistant chat (Gemini via the Express server).
import { Bot, Loader2, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, apiError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Message {
  from: "user" | "ai";
  text: string;
}

const SUGGESTIONS = [
  "Suggest fresh vegetables",
  "Create a weekly shopping list",
  "Best deals this week",
];

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { from: "ai", text: "Hello! How can I help you today? Ask me about fresh products, offers or shopping lists." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close the chat when clicking outside it (button + panel are inside panelRef)
  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    setMessages((prev) => [...prev, { from: "user", text: message }]);
    setInput("");
    setLoading(true);
    try {
      const { data } = await api.post("/ai/chat", { message });
      setMessages((prev) => [...prev, { from: "ai", text: data.reply }]);
    } catch (error) {
      setMessages((prev) => [...prev, { from: "ai", text: apiError(error, "Sorry, I could not answer right now. Please try again.") }]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  return (
    <div ref={panelRef}>
      <button
        onClick={() => setOpen(!open)}
        aria-label="AI Grocery Assistant"
        className="fixed bottom-24 right-3 z-40 flex items-center gap-2 rounded-full bg-green-600 p-3 font-semibold text-white shadow-lg hover:bg-green-700 sm:right-4 lg:bottom-6 lg:px-4"
      >
        {open ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
        <span className="hidden lg:inline">AI Assistant</span>
      </button>

      {open && (
        <div className="fixed bottom-40 right-3 z-40 flex h-[480px] w-[min(92vw,380px)] flex-col overflow-hidden rounded-3xl border border-green-100 bg-white shadow-2xl sm:right-4 lg:bottom-24">
          <div className="bg-green-700 px-5 py-4 text-white">
            <p className="font-bold">GreenBasket AI Assistant</p>
            <p className="text-xs text-green-100">Online • answers from real store products</p>
          </div>

          <div className="nice-scroll flex-1 space-y-3 overflow-y-auto bg-green-50/60 p-4">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.from === "user" ? "justify-end" : "justify-start")}>
                <p className={cn(
                  "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm",
                  m.from === "user" ? "bg-green-600 text-white" : "bg-white text-gray-800 shadow-sm"
                )}>
                  {m.text}
                </p>
              </div>
            ))}
            {loading && (
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Thinking...
              </p>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="flex flex-wrap gap-2 px-4 pt-3">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="rounded-full border border-green-200 px-3 py-1 text-xs font-semibold text-green-700 hover:bg-green-50">
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 p-4"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 rounded-full border border-green-200 px-4 py-2.5 text-sm outline-none focus:border-green-500"
            />
            <button type="submit" aria-label="Send" className="rounded-full bg-green-600 p-2.5 text-white hover:bg-green-700">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
