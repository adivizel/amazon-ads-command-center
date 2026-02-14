"""
Organization settings endpoints.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.database import get_db
from ..db.models import Organization, User
from ..auth.dependencies import get_current_user, require_role

router = APIRouter(prefix="/api/v1/organizations", tags=["organizations"])


class OrgResponse(BaseModel):
    id: str
    name: str
    slug: str
    plan: str
    model_config = {"from_attributes": True}


class OrgUpdate(BaseModel):
    name: Optional[str] = None
    plan: Optional[str] = None


@router.get("/me", response_model=OrgResponse)
async def get_my_org(
    user: Optional[User] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user is None:
        return OrgResponse(id="demo", name="Demo Org", slug="demo", plan="free")
    result = await db.execute(select(Organization).where(Organization.id == str(user.org_id)))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(404, "Organization not found")
    return OrgResponse.model_validate(org)


@router.patch("/me", response_model=OrgResponse)
async def update_my_org(
    body: OrgUpdate,
    user: User = Depends(require_role("owner")),
    db: AsyncSession = Depends(get_db),
):
    if user is None:
        raise HTTPException(403, "Auth required")
    result = await db.execute(select(Organization).where(Organization.id == str(user.org_id)))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(404, "Organization not found")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(org, k, v)
    await db.commit()
    await db.refresh(org)
    return OrgResponse.model_validate(org)
