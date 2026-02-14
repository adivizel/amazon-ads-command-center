"""
Auth endpoints: register, login, me, invite.
"""

import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.database import get_db
from ..db.models import Organization, User, UserRole
from .security import hash_password, verify_password, create_access_token
from .dependencies import get_current_user, require_role
from .schemas import (
    RegisterRequest, LoginRequest, InviteRequest,
    TokenResponse, UserResponse,
)

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


def _slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


@router.post("/register", response_model=TokenResponse)
async def register(body: RegisterRequest, db: AsyncSession = Depends(get_db)):
    # Check email uniqueness
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")

    org = Organization(name=body.org_name, slug=_slugify(body.org_name))
    db.add(org)
    await db.flush()

    user = User(
        org_id=str(org.id),
        email=body.email,
        hashed_password=hash_password(body.password),
        full_name=body.full_name,
        role=UserRole.owner,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = create_access_token(str(user.id), str(org.id), user.role.value)
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()
    if user is None or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid credentials")
    if not user.is_active:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Account disabled")

    token = create_access_token(str(user.id), str(user.org_id), user.role.value)
    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserResponse)
async def me(user: User = Depends(get_current_user)):
    if user is None:
        return UserResponse(
            id="demo", org_id="demo", email="demo@example.com",
            full_name="Demo User", role="owner", is_active=True,
        )
    return UserResponse.model_validate(user)


@router.post("/invite", response_model=UserResponse)
async def invite(
    body: InviteRequest,
    owner: User = Depends(require_role("owner")),
    db: AsyncSession = Depends(get_db),
):
    if owner is None:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Auth required for invites")

    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")

    user = User(
        org_id=str(owner.org_id),
        email=body.email,
        hashed_password=hash_password("changeme"),  # invited user should reset
        full_name=body.full_name,
        role=UserRole(body.role),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return UserResponse.model_validate(user)
