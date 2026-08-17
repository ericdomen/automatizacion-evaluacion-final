"use client";

import Link from "next/link";
import GameContainer from "@/components/GameContainer";

const KNOWN_SLUGS = ["snake", "space-shooter"] as const;

export default function GamePage({ params }: { params: { slug: string } }) {
  const { slug } = params;

  if (!KNOWN_SLUGS.includes(slug as (typeof KNOWN_SLUGS)[number])) {
    return <div className="empty-state">Juego no encontrado.</div>;
  }

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1>{slug === "snake" ? "Snake" : "Space Shooter"}</h1>
        <Link href={`/leaderboard/${slug}`} className="btn btn--secondary">
          Leaderboard
        </Link>
      </div>
      <GameContainer slug={slug as "snake" | "space-shooter"} />
    </div>
  );
}
