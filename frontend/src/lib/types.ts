export interface Game {
  id: number;
  title: string;
  slug: string;
  description: string | null;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  play_time: number;
  created_at: string;
}

export interface ScorePayload {
  game_slug: string;
  score: number;
  play_time: number;
}
