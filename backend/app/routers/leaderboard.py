from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.score import LeaderboardEntry
from app.crud.score import get_game_by_slug, top_scores_for_game

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])


@router.get("/{game_slug}", response_model=list[LeaderboardEntry])
def leaderboard(game_slug: str, limit: int = Query(10, ge=1, le=100), db: Session = Depends(get_db)):
    game = get_game_by_slug(db, game_slug)
    if not game:
        raise HTTPException(status_code=404, detail="Juego no encontrado")

    rows = top_scores_for_game(db, game_id=game.id, limit=limit)
    return [
        LeaderboardEntry(
            username=row.user.username,
            score=row.score,
            play_time=row.play_time,
            created_at=row.created_at,
        )
        for row in rows
    ]
