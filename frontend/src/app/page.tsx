"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Game } from "@/lib/types";

function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
      <path d="M2 1.5v9l8-4.5-8-4.5z" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M4 2h8v3.5a4 4 0 0 1-8 0V2z" />
      <path d="M4 3H1.5v1.5A2.5 2.5 0 0 0 4 7M12 3h2.5v1.5A2.5 2.5 0 0 1 12 7" />
      <path d="M8 9.5v2M5.5 14.5h5M6.5 11.5h3v3h-3z" />
    </svg>
  );
}

export default function HomePage() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Game[]>("/games")
      .then((res) => setGames(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>
          Bienvenido a <span className="accent">PixelHub</span>
        </h1>
        <p>Minijuegos retro directo del navegador. Suma puntaje, gana monedas, sube al leaderboard.</p>
      </section>

      {!loading && games.length === 0 && (
        <div className="empty-state">No hay juegos disponibles todavía.</div>
      )}

      <div className="grid-cards">
        {games.map((game) => (
          <div key={game.id} className="card">
            <h2 className="card__title">{game.title}</h2>
            <p>{game.description}</p>
            <div className="card__actions">
              <Link href={`/games/${game.slug}`} className="btn row" style={{ display: "inline-flex" }}>
                <PlayIcon /> Jugar
              </Link>
              <Link href={`/leaderboard/${game.slug}`} className="btn btn--secondary row" style={{ display: "inline-flex" }}>
                <TrophyIcon /> Leaderboard
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
