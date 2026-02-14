"""
Brand CRUD within an organization.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.database import get_db
from ..db.models import Brand, User
from ..auth.dependencies import get_current_user, require_role

router = APIRouter(prefix="/api/v1/brands", tags=["brands"])


class BrandCreate(BaseModel):
    name: str
    marketplace: str = "US"
    amazon_seller_id: str = ""
    targets_json: Optional[dict] = None
    defaults_json: Optional[dict] = None


class BrandUpdate(BaseModel):
    name: Optional[str] = None
    marketplace: Optional[str] = None
    amazon_seller_id: Optional[str] = None
    targets_json: Optional[dict] = None
    defaults_json: Optional[dict] = None
    is_active: Optional[bool] = None


class BrandResponse(BaseModel):
    id: str
    org_id: str
    name: str
    marketplace: str
    amazon_seller_id: str
    is_active: bool
    model_config = {"from_attributes": True}


@router.get("/", response_model=list[BrandResponse])
async def list_brands(
    user: Optional[User] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user is None:
        return []
    result = await db.execute(select(Brand).where(Brand.org_id == str(user.org_id)))
    return [BrandResponse.model_validate(b) for b in result.scalars().all()]


@router.post("/", response_model=BrandResponse)
async def create_brand(
    body: BrandCreate,
    user: User = Depends(require_role("owner", "manager")),
    db: AsyncSession = Depends(get_db),
):
    if user is None:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Auth required")
    brand = Brand(org_id=str(user.org_id), **body.model_dump())
    db.add(brand)
    await db.commit()
    await db.refresh(brand)
    return BrandResponse.model_validate(brand)


@router.get("/{brand_id}", response_model=BrandResponse)
async def get_brand(
    brand_id: str,
    user: Optional[User] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Brand).where(Brand.id == brand_id))
    brand = result.scalar_one_or_none()
    if not brand:
        raise HTTPException(404, "Brand not found")
    if user and str(brand.org_id) != str(user.org_id):
        raise HTTPException(403, "Not your brand")
    return BrandResponse.model_validate(brand)


@router.patch("/{brand_id}", response_model=BrandResponse)
async def update_brand(
    brand_id: str,
    body: BrandUpdate,
    user: User = Depends(require_role("owner", "manager")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Brand).where(Brand.id == brand_id))
    brand = result.scalar_one_or_none()
    if not brand:
        raise HTTPException(404, "Brand not found")
    if user and str(brand.org_id) != str(user.org_id):
        raise HTTPException(403, "Not your brand")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(brand, k, v)
    await db.commit()
    await db.refresh(brand)
    return BrandResponse.model_validate(brand)


@router.delete("/{brand_id}")
async def delete_brand(
    brand_id: str,
    user: User = Depends(require_role("owner")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Brand).where(Brand.id == brand_id))
    brand = result.scalar_one_or_none()
    if not brand:
        raise HTTPException(404, "Brand not found")
    if user and str(brand.org_id) != str(user.org_id):
        raise HTTPException(403, "Not your brand")
    await db.delete(brand)
    await db.commit()
    return {"ok": True}
