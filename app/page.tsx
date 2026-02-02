"use client";

import { useState } from "react";
import { ChatPanel } from "../components/ChatPanel";
import { UploadPanel } from "../components/UploadPanel";
import type { AnalysisSummary, ChatMessage } from "../types";

const makeId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export default function Home() {
  const [summary, setSummary] = useState<AnalysisSummary | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isBusy, setIsBusy] = useState(false);

  const handleAnalyzed = (newSummary: AnalysisSummary) => {
    setSummary(newSummary);
    setMessages([
      {
        id: makeId(),
        role: "assistant",
        content:
          "Your PDFs are indexed and ready. Ask anything, and I will surface the most relevant insights.",
        createdAt: Date.now()
      }
    ]);
  };

  const askQuestion = async (question: string) => {
    if (!summary) return;
    const userMessage: ChatMessage = {
      id: makeId(),
      role: "user",
      content: question,
      createdAt: Date.now()
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsBusy(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: summary.sessionId,
          question
        })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Failed to generate an answer.");
      }

      const payload = (await response.json()) as { answer: string };

      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          content: payload.answer,
          createdAt: Date.now()
        }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          content:
            error instanceof Error
              ? `I ran into an issue: ${error.message}`
              : "I ran into an unexpected issue answering that.",
          createdAt: Date.now()
        }
      ]);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-4 py-10 md:flex-row">
      <section className="md:w-2/5">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">PDF Insight Assistant</h1>
          <p className="mt-2 text-sm text-slate-600">
            Upload massive PDF libraries, index them with intelligent chunking, and interrogate
            their contents with focused, context-rich answers.
          </p>
          <div className="mt-6">
            <UploadPanel onAnalyzed={handleAnalyzed} />
          </div>
        </div>
      </section>

      <section className="md:w-3/5">
        <ChatPanel sessionSummary={summary} messages={messages} onAsk={askQuestion} isBusy={isBusy} />
      </section>
    </main>
  );
}
