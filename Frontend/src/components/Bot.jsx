import React, { useState, useEffect } from "react";
import axios from "axios";
import { SarvamAIClient } from "sarvamai";
import ChatHeader from "./bot/ChatHeader";
import ChatMessages from "./bot/ChatMessages";
import ChatInput from "./bot/ChatInput";

let _audioSession = 0;

const API = import.meta.env.VITE_API_URL || "http://localhost:1000";

const sarvam = new SarvamAIClient({
  apiSubscriptionKey: import.meta.env.VITE_SARVAM_API_KEY,
});

const Bot = ({ initialChat, onChatCreated, voiceSettings = { pace: 1.0, pitch: 0, loudness: 1.0 } }) => {
  const [text, setText] = useState("");
  const [chat, setChat] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [chatTitle, setChatTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  // audioState: "idle" | "loading" | "playing" | "paused" | "stopped"
  const [audioState, setAudioState] = useState("idle");
  const [audio, setAudio] = useState(null);
  const [audioList, setAudioList] = useState([]);
  const [selectedLang, setSelectedLang] = useState("hi-IN");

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

  // ── Chat ────────────────────────────────────────────────────────────────────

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

  // ── Audio ───────────────────────────────────────────────────────────────────

  const splitTextIntoChunks = (str, maxLen = 2000) => {
    const chunks = [];
    let start = 0;
    while (start < str.length) {
      let end = start + maxLen;
      if (end < str.length) {
        const lastSpace = str.lastIndexOf(" ", end);
        if (lastSpace > start) end = lastSpace;
      }
      chunks.push(str.slice(start, end).trim());
      start = end + 1;
    }
    return chunks.filter(Boolean);
  };

  const killAudio = (a) => {
    if (!a) return;
    a.onended = null;
    a.pause();
    a.currentTime = 0;
  };

  const playChain = (list, idx, session) => {
    if (session !== _audioSession || idx >= list.length) {
      if (session === _audioSession) setAudioState("idle");
      return;
    }
    const a = new Audio(`data:audio/wav;base64,${list[idx]}`);
    setAudio(a);
    setAudioState("playing");
    a.play();
    a.onended = () => playChain(list, idx + 1, session);
  };

  const handleSpeak = async (speakText) => {
    if (!speakText?.trim()) return;
    _audioSession++;
    const session = _audioSession;
    setAudio((prev) => { killAudio(prev); return null; });
    setAudioList([]);
    setAudioState("loading");
    try {
      const chunks = splitTextIntoChunks(speakText, 2000);
      const list = [];
      for (const chunk of chunks) {
        if (session !== _audioSession) return;
        const res = await sarvam.textToSpeech.convert({
          model: "bulbul:v3",
          text: chunk,
          target_language_code: selectedLang,
          speaker: "shubh",
          pace: voiceSettings.pace,
          pitch: voiceSettings.pitch,
          loudness: voiceSettings.loudness,
        });
        if (res.audios?.[0]) list.push(res.audios[0]);
      }
      if (session !== _audioSession) return;
      setAudioList(list);
      playChain(list, 0, session);
    } catch {
      if (session === _audioSession) setAudioState("idle");
    }
  };

  const handlePause  = () => { if (audio) audio.pause(); setAudioState("paused"); };
  const handleResume = () => { if (audio) audio.play();  setAudioState("playing"); };
  const handleStop   = () => {
    _audioSession++;
    setAudio((prev) => { killAudio(prev); return null; });
    setAudioState("stopped");
  };
  const handleStart  = (list) => {
    _audioSession++;
    playChain(list, 0, _audioSession);
  };
  const handleVoice  = () => {
    const lastBotMsg = [...chat].reverse().find((m) => m.role === "bot")?.text;
    handleSpeak(lastBotMsg);
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full">
      <ChatHeader chatTitle={chatTitle} />
      <ChatMessages
        chat={chat}
        loading={loading}
        pdfLoading={pdfLoading}
        onSuggestion={setText}
        onDownload={handleDownload}
      />
      <ChatInput
        text={text}
        onTextChange={setText}
        onSend={handleSend}
        onPdf={handlePdf}
        loading={loading}
        audioState={audioState}
        onVoice={handleVoice}
        onPause={handlePause}
        onResume={handleResume}
        onStop={handleStop}
        onStart={handleStart}
        audioList={audioList}
        selectedLang={selectedLang}
        onLangSelect={setSelectedLang}
      />
    </div>
  );
};

export default Bot;
