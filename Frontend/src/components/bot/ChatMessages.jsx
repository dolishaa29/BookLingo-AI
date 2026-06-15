import React from "react";
import { Sparkles, BookOpen } from "lucide-react";
import MessageBubble from "./MessageBubble";

const SUGGESTIONS = ["Summarize a book", "Translate this text", "Explain a concept"];

const ChatMessages = ({ chat, loading, pdfLoading, onSuggestion, onDownload }) => (
  <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">

    {chat.length === 0 && (
      <div className="flex flex-col items-center justify-center h-full gap-5 text-center px-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
          <BookOpen className="w-8 h-8 text-amber-300" />
        </div>
        <div>
          <p className="text-white font-semibold text-base">How can I help you?</p>
          <p className="text-white/40 text-sm mt-1">Upload a PDF or ask me anything about books</p>
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onSuggestion(s)}
              className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-amber-400/10 border border-white/10 hover:border-amber-400/30 text-white/50 hover:text-amber-200 text-xs transition-all duration-200"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    )}

    {chat.map((msg, idx) => (
      <MessageBubble key={idx} msg={msg} onDownload={onDownload} />
    ))}

    {(loading || pdfLoading) && (
      <div className="flex gap-2.5 justify-start">
        <div className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-400/25 flex items-center justify-center shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
        </div>
        <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/10 border border-white/15 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0ms]" />
          <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:150ms]" />
          <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    )}
  </div>
);

export default ChatMessages;
