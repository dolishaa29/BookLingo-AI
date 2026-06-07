import React, { useState, useRef } from "react";
import axios from "axios";
import { SarvamAIClient } from "sarvamai";

const sarvam = new SarvamAIClient({
  apiSubscriptionKey: import.meta.env.VITE_SARVAM_API_KEY,
});

const Bot = () => {
  const [text, setText] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const fileRef = useRef(null);
  const audioRef = useRef(null);

  const handleSend = async () => {
    if (!text.trim()) return;

    const userMsg = { text, role: "user" };
    setChat((prev) => [...prev, userMsg]);
    setText("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:1000/chat", { text });
      setChat((prev) => [...prev, { text: res.data.text, role: "bot" }]);
    } catch (err) {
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
        const audio = new Audio(`data:audio/wav;base64,${audioStr}`);
        audioRef.current = audio;
        setIsSpeaking(true);
        audio.play();
        audio.onended = () => setIsSpeaking(false);
      }
    } catch (err) {
      console.error("Audio error", err);
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
  };

  const handleVoice = () => {
    const lastBotMsg = [...chat].reverse().find((m) => m.role === "bot")?.text;
    handleSpeak(lastBotMsg);
  };

  const handlePdf = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";

    setChat((prev) => [...prev, { text: `📄 ${file.name}`, role: "user" }]);
    setPdfLoading(true);

    const formData = new FormData();
    formData.append("pdf", file);
    formData.append("prompt", "Summarize the main points of this document concisely.");

    try {
      const res = await axios.post(
        "http://localhost:1000/parse-pdf",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      const summary = res.data.result;
      setChat((prev) => [...prev, { text: summary, role: "bot" }]);
      handleSpeak(summary);
    } catch (err) {
      setChat((prev) => [
        ...prev,
        { text: err.response?.data?.message || "Failed to parse PDF.", role: "bot" },
      ]);
    } finally 
    {
      setPdfLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 border border-gray-200 rounded-2xl bg-white shadow-md flex flex-col h-[500px]">

      <div className="bg-blue-500 text-white p-4 rounded-t-2xl font-semibold">
        AI Bot
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chat.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`p-3 rounded-xl text-sm max-w-[80%] ${msg.role === "user" ? "bg-blue-500 text-white rounded-tr-none" : "bg-gray-100 text-gray-800 rounded-tl-none"}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {(loading || pdfLoading) && (
          <div className="text-gray-400 text-xs animate-pulse">
            {pdfLoading ? "Parsing PDF..." : "Typing..."}
          </div>
        )}
      </div>

      <div className="p-3 border-t flex gap-2 items-center">
      
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          onChange={handlePdf}
          className="hidden"
        />

        <button
          onClick={() => fileRef.current.click()}
          disabled={pdfLoading}
          title="Upload PDF"
          className="p-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded-xl text-sm"
        >
          📄
        </button>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask something..."
          className="flex-1 border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
        />

        {isSpeaking ? (
          <button onClick={handleStop} className="p-2 bg-red-100 hover:bg-red-200 rounded-xl text-sm text-red-600">
            stop
          </button>
        ) : (
          <button onClick={handleVoice} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm">
            speak
          </button>
        )}

        <button onClick={handleSend} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm">
          Send
        </button>
      </div>
    </div>
  );
};

export default Bot;
