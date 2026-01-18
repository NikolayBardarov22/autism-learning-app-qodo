"use client";
import { useState } from "react";
import ClientOnly from "@/components/ClientOnly";
import HomeScreen, { type GameKey } from "@/components/HomeScreen";
import GameInterface from "@/components/GameInterface";

export default function Page() {
  const [game, setGame] = useState<GameKey | null>(null);

  return (
    <ClientOnly>
      <div className="space-y-6 md:space-y-8">
        <HomeScreen onSelect={(g) => setGame(g)} />
        {game ? (
          <GameInterface game={game} onBack={() => setGame(null)} />
        ) : (
          <div className="text-center text-sm text-slate-600/90">
            Choose a game to begin. Voice and keyboard input are supported.
          </div>
        )}
      </div>
    </ClientOnly>
  );
}
