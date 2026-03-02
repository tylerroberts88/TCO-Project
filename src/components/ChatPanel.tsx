"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User, Loader2, Sparkles } from "lucide-react";
import { TCOResult } from "@/lib/tco-calculator";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatPanelProps {
  context?: TCOResult | null;
}

const SUGGESTED_QUESTIONS = [
  "What will insurance cost on this vehicle?",
  "Why is maintenance so high?",
  "What if I drive 20,000 miles per year?",
  "Is this vehicle reliable long-term?",
  "When is the best time to sell?",
  "How does this compare to the category average?",
];

export default function ChatPanel({ context }: ChatPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: content.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: context
            ? {
                vehicle: `${context.vehicle.year} ${context.vehicle.make} ${context.vehicle.model} ${context.vehicle.trim}`,
                totalTCO: context.totalTCO,
                monthlyEquivalent: context.monthlyEquivalent,
                costPerMile: context.costPerMile,
                breakdown: context.breakdown,
                yearlyBreakdown: context.yearlyBreakdown,
                regional: context.regional,
                inputs: {
                  zipCode: context.inputs.zipCode,
                  annualMiles: context.inputs.annualMiles,
                  ownershipYears: context.inputs.ownershipYears,
                },
              }
            : null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "I'm sorry, I couldn't process that request. Please make sure the AI chat API is configured (set ANTHROPIC_API_KEY in your environment). In the meantime, here's what I can tell you based on the data:\n\n" +
          (context
            ? `The ${context.vehicle.year} ${context.vehicle.make} ${context.vehicle.model} has a ${context.inputs.ownershipYears}-year TCO of $${context.totalTCO.toLocaleString()}, which breaks down to $${context.monthlyEquivalent}/month or $${context.costPerMile}/mile.`
            : "Select a vehicle and run a TCO analysis to get personalized insights."),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:bg-primary-hover transition-all hover:scale-105 flex items-center justify-center z-50"
          aria-label="Open AI Chat"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 w-full sm:w-[420px] h-[100dvh] sm:h-[600px] bg-surface border border-border sm:rounded-2xl shadow-2xl flex flex-col z-50 animate-slide-in">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">CarSmart AI</p>
                <p className="text-xs text-neutral">Ask anything about vehicle costs</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-neutral" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-xl rounded-tl-sm p-3 max-w-[85%]">
                    <p className="text-sm text-foreground">
                      Hi! I'm your CarSmart AI assistant. I can help you understand vehicle costs, compare options, and answer questions about ownership.
                      {context && (
                        <>
                          {" "}I have the TCO analysis for your{" "}
                          <strong>{context.vehicle.year} {context.vehicle.make} {context.vehicle.model}</strong> loaded. Ask me anything!
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-neutral font-medium uppercase tracking-wide">Suggested questions</p>
                  {SUGGESTED_QUESTIONS.slice(0, context ? 6 : 3).map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="block w-full text-left text-sm text-primary hover:bg-primary/5 rounded-lg px-3 py-2 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    msg.role === "user" ? "bg-primary" : "bg-primary/10"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-primary" />
                  )}
                </div>
                <div
                  className={`rounded-xl p-3 max-w-[85%] ${
                    msg.role === "user"
                      ? "bg-primary text-white rounded-tr-sm"
                      : "bg-muted text-foreground rounded-tl-sm"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-muted rounded-xl rounded-tl-sm p-3">
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about vehicle costs..."
                className="flex-1 px-4 py-2.5 bg-muted border-none rounded-xl text-sm text-foreground placeholder:text-neutral focus:outline-none focus:ring-2 focus:ring-primary/50"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-2.5 bg-primary text-white rounded-xl hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
