from sqlalchemy import desc
from sqlalchemy.orm import Session, joinedload

from app.models.score import Score
from app.models.game import Game
from app.models.user import User


def create_score(db: Session, *, user_id: int, game_id: int, score: int, play_time: float) -> Score:
    row = Score(user_id=user_id, game_id=game_id, score=score, play_time=play_time)
    db.add(row)
    # Coins reward: 1 coin per 10 points, simple economy hook.
    user = db.get(User, user_id)
    user.coins += score // 10
    db.commit()
    db.refresh(row)
    return row


def top_scores_for_game(db: Session, *, game_id: int, limit: int = 10) -> list[Score]:
    return (
        db.query(Score)
        .options(joinedload(Score.user))
        .filter(Score.game_id == game_id)
        .order_by(desc(Score.score))
        .limit(limit)
        .all()
    )


def get_game_by_slug(db: Session, slug: str) -> Game | None:
    return db.query(Game).filter(Game.slug == slug).first()
