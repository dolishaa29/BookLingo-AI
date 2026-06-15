import React, { useState } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";

export const LANGUAGES = [
  { code: "hi-IN", name: "Hindi" },
  { code: "en-IN", name: "English (India)" },
  { code: "bn-IN", name: "Bengali" },
  { code: "ta-IN", name: "Tamil" },
  { code: "te-IN", name: "Telugu" },
  { code: "kn-IN", name: "Kannada" },
  { code: "ml-IN", name: "Malayalam" },
  { code: "mr-IN", name: "Marathi" },
  { code: "gu-IN", name: "Gujarati" },
  { code: "pa-IN", name: "Punjabi" },
  { code: "od-IN", name: "Odia" },
  { code: "ar",    name: "Arabic" },
  { code: "fr-FR", name: "French" },
  { code: "es-ES", name: "Spanish" },
  { code: "de-DE", name: "German" },
  { code: "pt-PT", name: "Portuguese" },
  { code: "ru-RU", name: "Russian" },
  { code: "ja-JP", name: "Japanese" },
  { code: "ko-KR", name: "Korean" },
  { code: "zh-CN", name: "Chinese" },
  { code: "tr-TR", name: "Turkish" },
  { code: "it-IT", name: "Italian" },
  { code: "nl-NL", name: "Dutch" },
  { code: "pl-PL", name: "Polish" },
  { code: "sv-SE", name: "Swedish" },
];

const LanguageDropdown = ({ selectedLang, onSelect }) => {
  const [open, setOpen] = useState(false);
  const active = LANGUAGES.find((l) => l.code === selectedLang);

  return (
    <div className="relative">
      {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />}

      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all text-xs font-medium ${
          open
            ? "border-amber-400/60 bg-amber-400/10 text-amber-300"
            : "border-white/15 text-white/50 hover:border-amber-400/40 hover:text-amber-300 hover:bg-white/5"
        }`}
        title="Voice language"
      >
        <Globe className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{active?.name}</span>
        <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute bottom-full right-0 mb-2 w-52 bg-gray-950/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden">
          <div className="px-3 pt-3 pb-1.5">
            <p className="text-white/30 text-[10px] uppercase tracking-widest font-semibold">Voice Language</p>
          </div>
          <div className="overflow-y-auto max-h-60 px-1.5 pb-1.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => { onSelect(l.code); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all ${
                  selectedLang === l.code
                    ? "bg-amber-400/15 text-amber-300"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex-1 text-left">{l.name}</span>
                {selectedLang === l.code && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageDropdown;
