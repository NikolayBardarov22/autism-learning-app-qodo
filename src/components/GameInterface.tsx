"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GameKey } from "./HomeScreen";

// Utilities for speech synthesis
const speak = (text: string) => {
  if (typeof window === "undefined") return;
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = 0.95;
    utter.pitch = 1.0;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  } catch {}
};

function useSpeechRecognition(
  enabled: boolean,
  onFinalResult: (text: string) => void
) {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) setIsSupported(true);
    recognitionRef.current = SR ? new SR() : null;
    if (recognitionRef.current) {
      // Configure recognition
      recognitionRef.current.continuous = false; // push-to-talk style
      recognitionRef.current.interimResults = true; // capture live words
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (e: any) => {
        let interim = "";
        let finalText = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const result = e.results[i];
          const t = result[0]?.transcript ?? "";
          if (result.isFinal) finalText += t;
          else interim += t;
        }
        setInterimTranscript(interim.trim());
        if (finalText.trim()) {
          setInterimTranscript("");
          onFinalResult(finalText.trim());
        }
      };

      recognitionRef.current.onerror = (ev: any) => {
        setListening(false);
        const err = ev?.error as string | undefined;
        if (err === "not-allowed") setErrorMessage("Microphone permission blocked. Allow mic access in browser settings.");
        else if (err === "no-speech") setErrorMessage("Didn't catch that. Please try again.");
        else if (err === "audio-capture") setErrorMessage("No microphone found.");
        else setErrorMessage("Speech recognition error. Please try again.");
      };

      recognitionRef.current.onend = () => {
        setListening(false);
        setInterimTranscript("");
      };

      recognitionRef.current.onstart = () => {
        setListening(true);
        setErrorMessage(null);
      };
    }

    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {}
    };
  }, [onFinalResult]);

  const start = useCallback(() => {
    if (!enabled || !recognitionRef.current) return;
    try {
      // Stop any TTS to avoid feedback into the mic
      if (typeof window !== "undefined") window.speechSynthesis.cancel();
      setErrorMessage(null);
      setInterimTranscript("");
      recognitionRef.current.start();
    } catch {
      setListening(false);
    }
  }, [enabled]);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    setListening(false);
  }, []);

  return { start, stop, listening, isSupported, interimTranscript, errorMessage };
}

function Pill({ children, color = "from-amber-300 to-rose-300" }: { children: string; color?: string }) {
  return (
    <span className={`inline-block text-xs md:text-sm px-3 py-1 rounded-full bg-gradient-to-r ${color} text-slate-800/90 shadow-sm ring-1 ring-black/5`}>{children}</span>
  );
}

const animalData = [
  { name: "cow", sound: "Moo", emoji: "🐮" },
  { name: "sheep", sound: "Baa", emoji: "🐑" },
  { name: "pig", sound: "Oink", emoji: "🐷" },
  { name: "horse", sound: "Neigh", emoji: "🐴" },
  { name: "duck", sound: "Quack", emoji: "🦆" },
] as const;

const colorData = [
  { name: "red", emoji: "🔴", gradient: "from-rose-300 to-red-400" },
  { name: "blue", emoji: "🔵", gradient: "from-sky-300 to-blue-400" },
  { name: "green", emoji: "🟢", gradient: "from-emerald-300 to-green-400" },
  { name: "yellow", emoji: "🟡", gradient: "from-amber-300 to-yellow-400" },
  { name: "purple", emoji: "🟣", gradient: "from-violet-300 to-purple-400" },
] as const;

const numbers = Array.from({ length: 10 }, (_, i) => i + 1);

export default function GameInterface({ game, onBack }: { game: GameKey; onBack: () => void }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "system" | "user" | "assistant"; content: string }[]>([
    { role: "system", content: "Welcome! Tap the mic and speak, or type below." },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat to bottom when messages update
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const onFinalResult = useCallback((text: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    setInput(cleaned);
    handleSubmit(cleaned);
  }, []);

  const { start, stop, listening, isSupported, interimTranscript, errorMessage } = useSpeechRecognition(
    true,
    onFinalResult
  );

  const helpText = useMemo(() => {
    if (game === "animal") return "Say an animal like 'cow', 'pig', or 'duck'.";
    if (game === "color") return "Say a color like 'red', 'blue', or 'green'.";
    return "Say a number from one to ten, like 'three' or '7'.";
  }, [game]);

  useEffect(() => {
    speak(messages[messages.length - 1]?.content ?? "");
  }, [messages]);

  const askChat = useCallback(
    async (userText: string) => {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, mode: game }),
      });
      if (!res.ok) return "Let's try again!";
      const data = await res.json();
      return (data.reply as string) || "Let's try again!";
    },
    [game]
  );

  const handleSubmit = useCallback(
    async (text?: string) => {
      const userText = (text ?? input).trim();
      if (!userText) return;
      setMessages((m) => [...m, { role: "user", content: userText }]);

      // Game logic
      let assistant = "";
      const lower = userText.toLowerCase();

      if (game === "animal") {
        const found = animalData.find((a) => lower.includes(a.name));
        if (found) {
          assistant = `You said ${found.name}! It says ${found.sound}! ${found.emoji}`;
        } else {
          assistant = await askChat(userText);
        }
      } else if (game === "color") {
        const found = colorData.find((c) => lower.includes(c.name));
        if (found) {
          assistant = `That's ${found.name}! Beautiful choice ${found.emoji}`;
        } else {
          assistant = await askChat(userText);
        }
      } else {
        // counting
        const digit = lower.match(/\d+/)?.[0];
        const words: Record<string, number> = {
          one: 1,
          two: 2,
          three: 3,
          four: 4,
          five: 5,
          six: 6,
          seven: 7,
          eight: 8,
          nine: 9,
          ten: 10,
        };
        const w = Object.entries(words).find(([k]) => lower.includes(k));
        const n = digit ? parseInt(digit) : w ? w[1] : NaN;
        if (!Number.isNaN(n) && n >= 1 && n <= 10) {
          assistant = `Great! Let's count to ${n} together: ${Array.from({ length: n }, (_, i) => i + 1).join(", ")}.`;
        } else {
          assistant = await askChat(userText);
        }
      }

      setMessages((m) => [...m, { role: "assistant", content: assistant }]);
      setInput("");
    },
    [game, input, askChat]
  );

  // UI helpers
  const micClasses = `relative inline-flex h-12 w-12 items-center justify-center rounded-full shadow-lg ring-1 ring-black/10 transition ${
    listening ? "bg-rose-400 text-white animate-pulse" : "bg-white/90 hover:bg-white text-rose-500"
  }`;

  const panelGrad = "bg-gradient-to-br from-white/80 to-white/50 dark:from-white/10 dark:to-white/5";

  return (
    <div className="space-y-5 md:space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="px-3 py-2 rounded-xl bg-white/80 ring-1 ring-black/10 hover:bg-white shadow-sm text-sm font-medium">
          ← Back
        </button>
        <div className="flex items-center gap-2">
          <Pill>{game === "animal" ? "Animal" : game === "color" ? "Color" : "Counting"} game</Pill>
          <Pill color="from-sky-300 to-indigo-300">Voice-friendly</Pill>
        </div>
      </div>

      <div className={`rounded-3xl ${panelGrad} p-4 md:p-6 ring-1 ring-black/5 shadow-[0_10px_30px_rgba(0,0,0,.06)] backdrop-blur`}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg md:text-xl font-semibold text-slate-800/90">Say something</h3>
              <div className="flex items-center gap-2 text-xs text-slate-600/80">
                <span className="hidden sm:inline">{isSupported ? "Speech recognition enabled" : "Speech recognition not supported"}</span>
                <span className={`h-2 w-2 rounded-full ${listening ? "bg-rose-500" : "bg-slate-400"}`} aria-hidden />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                aria-label={listening ? "Stop listening" : "Start listening"}
                onClick={listening ? stop : start}
                className={micClasses}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Z" />
                  <path d="M19 11a7 7 0 0 1-14 0" stroke="currentColor" strokeWidth="2" fill="none" />
                  <path d="M12 18v3" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={helpText}
                className="flex-1 h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-sky-400/30 shadow-sm bg-white/90"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSubmit();
                }}
              />
              <button onClick={() => handleSubmit()} className="h-12 px-4 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-medium shadow-sm">
                Send
              </button>
            </div>

            {/* Live transcript and errors */}
            <div className="min-h-[1.25rem] text-sm">
              {listening && interimTranscript && (
                <div className="text-slate-600/90 mt-1">Heard: <span className="font-medium text-slate-800/90">{interimTranscript}</span></div>
              )}
              {!isSupported && (
                <div className="text-rose-600/90 mt-1">Speech recognition not supported in this browser.</div>
              )}
              {errorMessage && <div className="text-rose-600/90 mt-1">{errorMessage}</div>}
            </div>

            <div className="mt-3 text-sm text-slate-600/90">Tip: Tap the mic and speak clearly. {helpText}</div>

            <div className="mt-4 max-h-72 overflow-y-auto pr-1 space-y-2">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl text-sm ring-1 ring-black/5 shadow-sm ${
                    m.role === "assistant" ? "bg-emerald-50/70" : m.role === "user" ? "bg-sky-50/70" : "bg-white/60"
                  }`}
                >
                  {m.content}
                </div>
              ))}
              <div ref={endRef} />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg md:text-xl font-semibold text-slate-800/90">Try these</h3>
            {game === "animal" && (
              <div className="grid grid-cols-3 gap-2">
                {animalData.map((a) => (
                  <button
                    key={a.name}
                    onClick={() => handleSubmit(a.name)}
                    className="aspect-square rounded-2xl bg-white/80 ring-1 ring-black/5 hover:bg-white shadow-sm flex items-center justify-center text-2xl"
                  >
                    <span aria-label={a.name}>{a.emoji}</span>
                  </button>
                ))}
              </div>
            )}

            {game === "color" && (
              <div className="grid grid-cols-3 gap-2">
                {colorData.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => handleSubmit(c.name)}
                    className={`aspect-square rounded-2xl ring-1 ring-black/5 hover:brightness-105 shadow-sm bg-gradient-to-br ${c.gradient} flex items-center justify-center text-2xl`}
                  >
                    <span aria-label={c.name}>{c.emoji}</span>
                  </button>
                ))}
              </div>
            )}

            {game === "counting" && (
              <div className="grid grid-cols-5 gap-2">
                {numbers.map((n) => (
                  <button
                    key={n}
                    onClick={() => handleSubmit(String(n))}
                    className="aspect-square rounded-2xl bg-white/80 ring-1 ring-black/5 hover:bg-white shadow-sm font-semibold text-slate-800"
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
