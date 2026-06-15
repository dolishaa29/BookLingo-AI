import React from "react";
import { Sparkles } from "lucide-react";

const ChatHeader = ({ chatTitle }) => (
  <div className="flex items-center gap-3 px-5 py-3 bg-white/10 backdrop-blur-md border-b border-white/15">
    <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center">
      <Sparkles className="w-4 h-4 text-amber-300" />
    </div>
    <div>
      <p className="text-white font-semibold text-sm">{chatTitle || "AI Assistant"}</p>
      <p className="text-amber-300/70 text-xs">Ask anything about your books</p>
    </div>
    <div className="ml-auto flex items-center gap-1.5">
      <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
      <span className="text-white/40 text-xs">Online</span>
    </div>
  </div>
);

export default ChatHeader;
