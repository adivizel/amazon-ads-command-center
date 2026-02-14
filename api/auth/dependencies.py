"""
FastAPI dependencies for auth and multi-tenancy.
"""

import os
from typing import Optional

from fastapi import Depends, Header, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.database import get_db
from ..db.models import Brand, User
from .security import decode_token

bearer_scheme = HTTPBearer(auto_error=False)

REQUIRE_AUTH = os.getenv("REQUIRE_AUTH", "false").lower() == "true"


async def get_current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> Optional[User]:
    if not REQUIRE_AUTH:
        return None

    if creds is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")

    payload = decode_token(creds.credentials)
    if payload is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token")

    result = await db.execute(select(User).where(User.id == payload["sub"]))
    user = result.scalar_one_or_none()
    if user is None or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User not found or inactive")
    return user


def require_role(*roles: str):
    async def _dep(user: Optional[User] = Depends(get_current_user)):
        if not REQUIRE_AUTH:
            return None
        if user is None or user.role.value not in roles:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Insufficient permissions")
        return user
    return _dep


async def get_current_brand(
    x_brand_id: Optional[str] = Header(None),
    user: Optional[User] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Optional[Brand]:
    if not REQUIRE_AUTH or x_brand_id is None:
        return None

    result = await db.execute(select(Brand).where(Brand.id == x_brand_id))
    brand = result.scalar_one_or_none()
    if brand is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Brand not found")
    if user and str(brand.org_id) != str(user.org_id):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Brand does not belong to your organization")
    return brand
