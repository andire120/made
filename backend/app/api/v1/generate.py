from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.models import User
from app.db.session import get_db
from app.dependencies import get_current_user
from app.schemas.generate import GenerateRequest, GenerateResponse
from app.services.generator import generate_report_card

router = APIRouter(prefix="/generate", tags=["generate"])


@router.post("/report-card", response_model=GenerateResponse)
async def post_generate_report_card(
    data: GenerateRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        return await generate_report_card(db, user.id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
