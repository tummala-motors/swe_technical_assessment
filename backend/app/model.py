from pydantic import BaseModel, Field
from typing import List, Optional

class VehicleCreate(BaseModel):
    vin: str = Field(min_length=1)
    manufacturer: str = Field(min_length=1)
    model: str = Field(min_length=1)
    description: str = Field(min_length=1)
    image_urls: List[str] = Field(default_factory=list)

class VehicleListItem(BaseModel):
    number: int
    vin: str
    manufacturer: str
    model: str
    listing_path: str
    image_url: Optional[str] = None
    image_urls: List[str] = Field(default_factory=list)
    description: Optional[str] = None

class VehicleDetail(BaseModel):
    vin: str
    manufacturer: str
    model: str
    description: str
    image_urls: List[str]
