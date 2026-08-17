from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.metrics import scores_submitted_total
from app.models.user import User
from app.schemas.score import ScoreCreate, ScoreRead
from app.crud.score import create_score, get_game_by_slug

router = APIRouter(prefix="/scores", tags=["scores"])


@router.post("", response_model=ScoreRead, status_code=status.HTTP_201_CREATED)
def submit_score(
    payload: ScoreCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    game = get_game_by_slug(db, payload.game_slug)
    if not game:
        raise HTTPException(status_code=404, detail="Juego no encontrado")

    row = create_score(
        db,
        user_id=current_user.id,
        game_id=game.id,
        score=payload.score,
        play_time=payload.play_time,
    )
    scores_submitted_total.labels(game_slug=payload.game_slug).inc()
    return row
