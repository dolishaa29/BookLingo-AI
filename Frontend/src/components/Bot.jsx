import React, { useState, useEffect } from "react";
import axios from "axios";
import { SarvamAIClient } from "sarvamai";
import { Send, Paperclip, Volume2, VolumeX, Sparkles, FileText, User, BookOpen, Download } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:1000";

const sarvam = new SarvamAIClient({
  apiSubscriptionKey: import.meta.env.VITE_SARVAM_API_KEY,
});

const Bot = ({ initialChat, onChatCreated }) => {
  const [text, setText] = useState("");
  const [chat, setChat] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [chatTitle, setChatTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audio, setAudio] = useState(null);

  useEffect(() => {
    if (initialChat) {
      setChat(initialChat.messages || []);
      setChatId(initialChat._id);
      setChatTitle(initialChat.title || "");
    } else {
      setChat([]);
      setChatId(null);
      setChatTitle("");
    }
  }, [initialChat]);

  const handleSend = async () => {
    if (!text.trim()) return;
    const userMsg = { text, role: "user" };
    setChat((prev) => [...prev, userMsg]);
    setText("");
    setLoading(true);
    try {
      const res = await axios.post(`${API}/chat`, { text, chatId }, { withCredentials: true });
      setChat((prev) => [...prev, { text: res.data.text, role: "bot" }]);
    } catch {
      setChat((prev) => [...prev, { text: "Error getting response.", role: "bot" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async (speakText) => {
    if (!speakText?.trim()) return;
    try {
      const res = await sarvam.textToSpeech.convert({
        model: "bulbul:v3",
        text: speakText,
        target_language_code: "hi-IN",
        speaker: "shubh",
      });
      const audioStr = res.audios?.[0];
      if (audioStr) {
        const newAudio = new Audio(`data:audio/wav;base64,${audioStr}`);
        setAudio(newAudio);
        setIsSpeaking(true);
        newAudio.play();
        newAudio.onended = () => setIsSpeaking(false);
      }
    } catch {}
  };

  const handleStop = () => {
    if (audio) { audio.pause(); audio.currentTime = 0; }
    setIsSpeaking(false);
  };

  const handleVoice = () => {
    const lastBotMsg = [...chat].reverse().find((m) => m.role === "bot")?.text;
    handleSpeak(lastBotMsg);
  };

  const handleDownload = (summaryText, filename) => {
    const blob = new Blob([summaryText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename ? filename.replace(/\.pdf$/i, "_summary.txt") : "summary.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePdf = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    setChat((prev) => [...prev, { text: file.name, role: "user", isPdf: true }]);
    setPdfLoading(true);
    const formData = new FormData();
    formData.append("pdf", file);
    formData.append("prompt", "Read this document carefully and write a clean, well-structured summary in plain paragraphs. Extract only the most important points, key ideas, and core findings. Do not use bullet points, headers, or formatting symbols. Write in clear, fluent English as a single cohesive summary that a reader can understand without having read the original document.");
    try {
      const res = await axios.post(`${API}/parse-pdf`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });
      const summary = res.data.result;
      const newChatId = res.data.chatId;
      const title = res.data.title || file.name;
      setChatId(newChatId);
      setChatTitle(title);
      setChat((prev) => [...prev, { text: summary, role: "bot", isSummary: true, summaryTitle: title }]);
      handleSpeak(summary);
      if (onChatCreated) onChatCreated({ _id: newChatId, title });
    } catch (err) {
      setChat((prev) => [...prev, { text: err.response?.data?.message || "Failed to parse PDF.", role: "bot" }]);
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">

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
              {["Summarize a book", "Translate this text", "Explain a concept"].map((s) => (
                <button
                  key={s}
                  onClick={() => setText(s)}
                  className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-amber-400/10 border border-white/10 hover:border-amber-400/30 text-white/50 hover:text-amber-200 text-xs transition-all duration-200"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {chat.map((msg, idx) => (
          <div key={idx} className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>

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
                    onClick={() => handleDownload(msg.text, msg.summaryTitle)}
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

      <div className="px-4 pb-4 pt-2">
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-3 py-2 focus-within:border-amber-400/40 focus-within:ring-2 focus-within:ring-amber-400/10 transition-all">

          <input id="pdfUpload" type="file" accept="application/pdf" onChange={handlePdf} className="hidden" />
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
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask something..."
            className="flex-1 bg-transparent text-white placeholder-white/35 text-sm outline-none"
          />

          <button
            onClick={isSpeaking ? handleStop : handleVoice}
            className={`p-1.5 rounded-lg transition-all ${
              isSpeaking ? "text-red-400 hover:bg-red-400/10" : "text-white/40 hover:text-amber-300 hover:bg-white/10"
            }`}
            title={isSpeaking ? "Stop" : "Speak last reply"}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={handleSend}
            disabled={!text.trim() || loading}
            className="p-1.5 rounded-lg bg-amber-500/80 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Bot;
