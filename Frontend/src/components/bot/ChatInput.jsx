import React from "react";
import { Send, Paperclip, Volume2, Play, Pause, Square } from "lucide-react";
import LanguageDropdown from "./LanguageDropdown";

const ChatInput = ({
  text, onTextChange, onSend, onPdf, loading,
  audioState, onVoice, onPause, onResume, onStop, onStart, audioList,
  selectedLang, onLangSelect,
}) => (
  <div className="px-4 pb-4 pt-2">
    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-3 py-2 focus-within:border-amber-400/40 focus-within:ring-2 focus-within:ring-amber-400/10 transition-all">

      <input id="pdfUpload" type="file" accept="application/pdf" onChange={onPdf} className="hidden" />
      <label
        htmlFor="pdfUpload"
        className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer transition-all"
        title="Upload PDF"
      >
        <Paperclip className="w-4 h-4 text-white/40 hover:text-amber-300 transition-colors" />
      </label>

      <input
        type="text"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSend()}
        placeholder="Ask something..."
        className="flex-1 bg-transparent text-white placeholder-white/35 text-sm outline-none"
      />

      <LanguageDropdown selectedLang={selectedLang} onSelect={onLangSelect} />

      {(audioState === "idle" || audioState === "loading") && (
        <button
          onClick={onVoice}
          disabled={audioState === "loading"}
          className="p-1.5 rounded-lg text-white/40 hover:text-amber-300 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          title="Speak last reply"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      )}

      {(audioState === "playing" || audioState === "paused") && (
        <>
          <button
            onClick={audioState === "playing" ? onPause : onResume}
            className="p-1.5 rounded-lg text-amber-300 hover:bg-amber-400/10 transition-all"
            title={audioState === "playing" ? "Pause" : "Resume"}
          >
            {audioState === "playing" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={onStop}
            className="p-1.5 rounded-lg text-red-400 hover:bg-red-400/10 transition-all"
            title="Stop"
          >
            <Square className="w-4 h-4" />
          </button>
        </>
      )}

      {audioState === "stopped" && (
        <button
          onClick={() => onStart(audioList)}
          className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-400/10 transition-all"
          title="Start"
        >
          <Play className="w-4 h-4" />
        </button>
      )}

      <button
        onClick={onSend}
        disabled={!text.trim() || loading}
        className="p-1.5 rounded-lg bg-amber-500/80 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
      >
        <Send className="w-4 h-4 text-white" />
      </button>
    </div>
  </div>
);

export default ChatInput;
