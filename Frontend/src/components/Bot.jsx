import React, { useState, useEffect, useRef } from "react";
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
  const [audioList, setAudioList] = useState([]);
  const [selectedLang, setSelectedLang] = useState("hi-IN");
  const audioCtxRef = useRef(null);
  const sourceRef = useRef(null);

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

  const getAudioCtx = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      audioCtxRef.current = new AudioContext();
    }
    return audioCtxRef.current;
  };

  const stopSource = () => {
    if (sourceRef.current) {
      try { sourceRef.current.onended = null; sourceRef.current.stop(); } catch {}
      sourceRef.current = null;
    }
  };

  // bulbul:v3 does not support pitch/loudness — apply them client-side via Web Audio API
  const playChain = (list, idx, session) => {
    if (session !== _audioSession || idx >= list.length) {
      if (session === _audioSession) setAudioState("idle");
      return;
    }

    const ctx = getAudioCtx();
    const binary = atob(list[idx]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

    const onDecodeSuccess = (buffer) => {
      if (session !== _audioSession) return;
      stopSource();

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.detune.value = voiceSettings.pitch * 100;

      const gain = ctx.createGain();
      gain.gain.value = Math.max(0, voiceSettings.loudness);

      source.connect(gain);
      gain.connect(ctx.destination);
      sourceRef.current = source;

      const startSource = () => {
        setAudioState("playing");
        source.start(0);
        source.onended = () => {
          if (session === _audioSession) playChain(list, idx + 1, session);
        };
      };

      // AudioContext may start suspended due to browser autoplay policy
      if (ctx.state === "suspended") {
        ctx.resume().then(startSource).catch(() => {
          if (session === _audioSession) setAudioState("idle");
        });
      } else {
        startSource();
      }
    };

    const onDecodeError = () => {
      // Skip the failed chunk and continue
      if (session === _audioSession) playChain(list, idx + 1, session);
    };

    ctx.decodeAudioData(bytes.buffer.slice(0), onDecodeSuccess, onDecodeError);
  };

  const handleSpeak = async (speakText) => {
    if (!speakText?.trim()) return;
    _audioSession++;
    const session = _audioSession;
    stopSource();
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

  const handlePause  = () => { audioCtxRef.current?.suspend(); setAudioState("paused"); };
  const handleResume = () => { audioCtxRef.current?.resume(); setAudioState("playing"); };
  const handleStop   = () => {
    _audioSession++;
    stopSource();
    setAudioState("idle");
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
        selectedLang={selectedLang}
        onLangSelect={setSelectedLang}
      />
    </div>
  );
};

export default Bot;
