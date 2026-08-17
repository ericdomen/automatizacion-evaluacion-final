"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { LeaderboardEntry } from "@/lib/types";

function rankClass(i: number) {
  if (i === 0) return "rank rank--1";
  if (i === 1) return "rank rank--2";
  if (i === 2) return "rank rank--3";
  return "rank text-faint";
}

export default function LeaderboardPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<LeaderboardEntry[]>(`/leaderboard/${slug}`)
      .then((res) => setEntries(res.data))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div>
      <h1>
        Leaderboard — <span className="text-cyan">{slug}</span>
      </h1>

      {!loading && entries.length === 0 ? (
        <div className="empty-state">Nadie ha jugado todavía. ¡Sé el primero!</div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Jugador</th>
                <th>Puntaje</th>
                <th>Tiempo (s)</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, i) => (
                <tr key={`${entry.username}-${entry.created_at}`}>
                  <td className={rankClass(i)}>{i + 1}</td>
                  <td>{entry.username}</td>
                  <td className="text-cyan">{entry.score}</td>
                  <td className="text-dim">{entry.play_time.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
