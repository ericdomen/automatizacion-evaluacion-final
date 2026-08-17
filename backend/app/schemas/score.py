from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

# Basic anti-cheat: no minigame here plausibly awards more than this per second.
MAX_SCORE_PER_SECOND = 50


class ScoreCreate(BaseModel):
    game_slug: str
    score: int = Field(ge=0, le=1_000_000)
    play_time: float = Field(gt=0, le=3600, description="Seconds the run lasted")

    @model_validator(mode="after")
    def score_not_absurd_for_playtime(self):
        if self.score / self.play_time > MAX_SCORE_PER_SECOND:
            raise ValueError("score too high for reported play_time")
        return self


class ScoreRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    game_id: int
    score: int
    play_time: float
    created_at: datetime


class LeaderboardEntry(BaseModel):
    username: str
    score: int
    play_time: float
    created_at: datetime
