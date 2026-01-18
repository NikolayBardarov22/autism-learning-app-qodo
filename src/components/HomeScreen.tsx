"use client";
import { useState } from "react";

const gradientBg =
  "bg-gradient-to-br from-amber-300 via-sky-200 to-indigo-200 dark:from-amber-400 dark:via-sky-300 dark:to-indigo-300";

const cardBase =
  "rounded-3xl p-6 shadow-[0_10px_30px_rgba(0,0,0,.08)] ring-1 ring-black/5 backdrop-blur bg-white/80 dark:bg-white/10 transition-transform duration-300 hover:-translate-y-1";

const games = [
  {
    key: "animal" as const,
    title: "Animal Game",
    description: "Recognize farm animals and their sounds",
    emoji: "🐮",
  },
  {
    key: "counting" as const,
    title: "Counting Game",
    description: "Learn numbers and counting",
    emoji: "🔢",
  },
  {
    key: "color" as const,
    title: "Color Game",
    description: "Identify colors and have fun",
    emoji: "🎨",
  },
];

export type GameKey = (typeof games)[number]["key"];

export default function HomeScreen({ onSelect }: { onSelect: (game: GameKey) => void }) {
  const [focused, setFocused] = useState<GameKey | null>(null);

  return (
    <div className={`min-h-[70vh] w-full ${gradientBg} rounded-4xl p-6 md:p-10 relative overflow-hidden`}>      
      <div className="absolute inset-0 pointer-events-none [mask-image:radial-gradient(60%_60%_at_50%_30%,black,transparent)]" />
      <div className="relative z-10 max-w-6xl mx-auto">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-800/90 drop-shadow-sm">
            Welcome to BrightMind
          </h1>
          <p className="mt-3 md:mt-4 text-base md:text-lg text-slate-700/80 max-w-2xl mx-auto">
            A calm, voice-friendly learning space designed with care for children with autism.
          </p>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {games.map((g) => (
            <button
              key={g.key}
              onMouseEnter={() => setFocused(g.key)}
              onMouseLeave={() => setFocused(null)}
              onClick={() => onSelect(g.key)}
              className={`${cardBase} text-left group focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400/50`}
            >
              <div className="flex items-center gap-4">
                <span className="text-4xl md:text-5xl drop-shadow-sm" aria-hidden>
                  {g.emoji}
                </span>
                <div>
                  <h2 className="text-xl md:text-2xl font-semibold text-slate-800/90">
                    {g.title}
                  </h2>
                  <p className="text-slate-600/90 mt-1 text-sm md:text-base">
                    {g.description}
                  </p>
                </div>
              </div>
              <div className="mt-4 h-2 rounded-full bg-gradient-to-r from-amber-300 via-sky-300 to-indigo-300 opacity-70 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
