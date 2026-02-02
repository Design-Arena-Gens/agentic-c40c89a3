import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import type { AnalysisSummary, ChatMessage } from "../types";

interface ChatPanelProps {
  sessionSummary: AnalysisSummary | null;
  messages: ChatMessage[];
  onAsk: (question: string) => Promise<void>;
  isBusy: boolean;
}

interface AskForm {
  question: string;
}

export function ChatPanel({ sessionSummary, messages, onAsk, isBusy }: ChatPanelProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting }
  } = useForm<AskForm>({ defaultValues: { question: "" } });
  const scrollAnchor = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollAnchor.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sessionSummary]);

  const submitQuestion = async (payload: AskForm) => {
    if (!payload.question.trim()) return;
    await onAsk(payload.question.trim());
    reset();
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-4">
        <h2 className="text-lg font-semibold text-slate-800">Insight Assistant</h2>
        <p className="text-sm text-slate-500">
          Ask in-depth questions about your uploaded documents. The assistant leverages TF-IDF
          semantic search to surface the most relevant passages.
        </p>
        {sessionSummary && (
          <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-500 md:grid-cols-4">
            <div>
              <dt className="font-semibold text-slate-600">Session</dt>
              <dd className="truncate">{sessionSummary.sessionId}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-600">Documents</dt>
              <dd>{sessionSummary.documents}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-600">Chunks</dt>
              <dd>{sessionSummary.chunks}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-600">Words</dt>
              <dd>{sessionSummary.words.toLocaleString()}</dd>
            </div>
            <div className="col-span-2">
              <dt className="font-semibold text-slate-600">Files</dt>
              <dd className="truncate">{sessionSummary.fileNames.join(", ")}</dd>
            </div>
          </dl>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[85%] rounded-lg px-4 py-3 text-sm shadow-sm ${
              message.role === "assistant"
                ? "bg-blue-50 text-blue-900"
                : "ml-auto bg-slate-100 text-slate-800"
            }`}
          >
            <div className="text-xs uppercase tracking-wide text-slate-400">
              {message.role === "assistant" ? "Assistant" : "You"}
            </div>
            <div className="mt-1 whitespace-pre-wrap">{message.content}</div>
          </div>
        ))}
        <div ref={scrollAnchor} />
      </div>

      <div className="border-t border-slate-200 p-4">
        <form onSubmit={handleSubmit(submitQuestion)} className="flex gap-2">
          <input
            type="text"
            placeholder={
              sessionSummary
                ? "Ask anything about your PDFs..."
                : "Upload PDFs to begin analyzing..."
            }
            disabled={!sessionSummary || isBusy || isSubmitting}
            {...register("question")}
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={!sessionSummary || isBusy || isSubmitting}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isBusy || isSubmitting ? "Thinking…" : "Ask"}
          </button>
        </form>
      </div>
    </div>
  );
}
