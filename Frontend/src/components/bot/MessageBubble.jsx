import React from "react";
import { Sparkles, FileText, User, Download } from "lucide-react";

const MessageBubble = ({ msg, onDownload }) => (
  <div className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>

    {msg.role === "bot" && (
      <div className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-400/25 flex items-center justify-center shrink-0 mt-1">
        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
      </div>
    )}

    {msg.isPdf ? (
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl rounded-tr-sm bg-amber-500/80 border border-amber-400/30 max-w-[72%]">
        <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
          <FileText className="w-3.5 h-3.5 text-white" />
        </div>
        <div>
          <p className="text-white text-sm font-medium leading-tight">{msg.text}</p>
          <p className="text-white/60 text-xs">PDF uploaded</p>
        </div>
      </div>
    ) : (
      <div className={`flex flex-col gap-1.5 max-w-[72%] ${msg.role === "user" ? "items-end" : "items-start"}`}>
        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          msg.role === "user"
            ? "rounded-tr-sm bg-amber-500/80 border border-amber-400/30 text-white"
            : "rounded-tl-sm bg-white/10 backdrop-blur-sm border border-white/15 text-white/90"
        }`}>
          {msg.text}
        </div>
        {msg.isSummary && (
          <button
            onClick={() => onDownload(msg.text, msg.summaryTitle)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-400/30 border border-amber-400/25 text-amber-300 text-xs transition-all"
          >
            <Download className="w-3 h-3" />
            Download Summary
          </button>
        )}
      </div>
    )}

    {msg.role === "user" && (
      <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-1">
        <User className="w-3.5 h-3.5 text-white/60" />
      </div>
    )}
  </div>
);

export default MessageBubble;
