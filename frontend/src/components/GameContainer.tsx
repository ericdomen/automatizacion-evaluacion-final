"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/auth";
import { posthog } from "@/lib/posthog";

interface GameContainerProps {
  slug: "snake" | "space-shooter";
}

// Each game module exports a factory: mount a Phaser.Game into `parent`,
// call `onGameOver(score, playTimeSeconds)` exactly once when the run ends.
type GameFactory = (
  parent: HTMLDivElement,
  onGameOver: (score: number, playTime: number) => void
) => Promise<{ destroy: () => void }>;

const GAME_FACTORIES: Record<string, () => Promise<{ createGame: GameFactory }>> = {
  snake: () => import("@/games/snake"),
  "space-shooter": () => import("@/games/spaceShooter"),
};

export default function GameContainer({ slug }: GameContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useAuthStore((s) => s.token);
  const [lastResult, setLastResult] = useState<{ score: number; submitted: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let destroyed = false;
    let gameHandle: { destroy: () => void } | null = null;

    const handleGameOver = async (score: number, playTime: number) => {
      if (destroyed) return;
      setLastResult({ score, submitted: false });
      posthog.capture("game_over", { game_id: slug, score, play_time: playTime });

      if (!token) {
        setError("Inicia sesión para guardar tu puntaje.");
        return;
      }
      try {
        await api.post("/scores", { game_slug: slug, score, play_time: playTime });
        setLastResult({ score, submitted: true });
        setError(null);
        posthog.capture("score_submitted", { game_id: slug, score, play_time: playTime });
      } catch {
        setError("No se pudo enviar el puntaje.");
      }
    };

    GAME_FACTORIES[slug]().then(({ createGame }) => {
      if (destroyed || !containerRef.current) return;
      posthog.capture("game_started", { game_id: slug });
      createGame(containerRef.current, handleGameOver).then((handle) => {
        if (destroyed) {
          handle.destroy();
        } else {
          gameHandle = handle;
        }
      });
    });

    return () => {
      destroyed = true;
      gameHandle?.destroy();
    };
  }, [slug, token]);

  return (
    <div style={{ marginTop: "1.25rem" }}>
      <div ref={containerRef} id="game-root" className="game-frame" />
      {lastResult && (
        <p className="result-banner">
          Puntaje: <strong>{lastResult.score}</strong> — {lastResult.submitted ? "guardado" : "enviando..."}
        </p>
      )}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
