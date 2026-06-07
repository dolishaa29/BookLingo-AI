import React, { useState } from "react";
import axios from "axios";
import { SarvamAIClient } from "sarvamai";

const sarvam = new SarvamAIClient({
  apiSubscriptionKey: import.meta.env.VITE_SARVAM_API_KEY,
});

const Bot = () => {
  const [text, setText] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!text.trim()) return;

    const userMsg = { text, role: "user" };
    setChat((prev) => [...prev, userMsg]);
    setText("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:1000/chat",
        {
            text
        });
      setChat((prev) => [...prev, { text: res.data.text, role: "bot" }]);
    }
    catch (err) {
      setChat((prev) => [...prev, { text: "Error getting response.", role: "bot" }]);
    }
    finally {
      setLoading(false);
    }
  };


  const handleVoice = async () => {
    const lastBotMsg = [...chat].reverse().find((m) => m.role === "bot")?.text;
    const speakText = lastBotMsg 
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
        new Audio(`data:audio/wav;base64,${audioStr}`).play();
      }
    } catch (err) {
      console.error("Audio error", err);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 border border-gray-200 rounded-2xl bg-white shadow-md flex flex-col h-[500px]">

      <div className="bg-blue-500 text-white p-4 rounded-t-2xl font-semibold">
        AI Health Bot
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chat.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`p-3 rounded-xl text-sm max-w-[80%] ${msg.role === "user" ? "bg-blue-500 text-white rounded-tr-none" : "bg-gray-100 text-gray-800 rounded-tl-none"}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && <div className="text-gray-400 text-xs animate-pulse">Typing...</div>}
      </div>

      <div className="p-3 border-t flex gap-2 items-center">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask something..."
          className="flex-1 border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
        />

        <button onClick={handleVoice} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl">
          speak
        </button>

        <button onClick={handleSend} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm">
          Send
        </button>

      </div>
    </div>
  );
};

export default Bot;
