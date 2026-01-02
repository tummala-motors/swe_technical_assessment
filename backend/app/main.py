from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List

from .db import get_conn
from .model import VehicleCreate, VehicleListItem, VehicleDetail

app = FastAPI(title="Tummala Motors API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/vehicles", response_model=List[VehicleListItem])
def list_vehicles():
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                select 1
                from information_schema.columns
                where table_schema='public' and table_name='vehicles' and column_name='created_at'
                limit 1
            """)
            has_created_at = cur.fetchone() is not None

            order_by = "created_at desc" if has_created_at else "id desc"
            cur.execute(f"select vin, manufacturer, model, description, image_urls from public.vehicles order by {order_by};")
            rows = cur.fetchall()

    result = []
    for i, row in enumerate(rows):
        image_urls = row[4] or []
        if isinstance(image_urls, str):
            try:
                import json
                image_urls = json.loads(image_urls)
            except:
                image_urls = []
        valid_image_urls = []
        if image_urls and isinstance(image_urls, (list, tuple)):
            for url in image_urls:
                if url and isinstance(url, str) and url.strip():
                    valid_image_urls.append(url.strip())
        
        first_image = valid_image_urls[0] if valid_image_urls else None
        
        result.append(
            VehicleListItem(
                number=i + 1,
                vin=row[0],
                manufacturer=row[1],
                model=row[2],
                listing_path=f"/vehicles/{row[0]}",
                image_url=first_image,
                image_urls=valid_image_urls,
                description=row[3] if row[3] else None
            )
        )
    return result

@app.get("/vehicles/{vin}", response_model=VehicleDetail)
def get_vehicle(vin: str):
    vin_clean = vin.strip()

    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                select vin, manufacturer, model, description, image_urls
                from public.vehicles
                where upper(vin) = upper(%s)
                """,
                (vin_clean,),
            )
            row = cur.fetchone()

    if not row:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    return VehicleDetail(
        vin=row[0],
        manufacturer=row[1],
        model=row[2],
        description=row[3],
        image_urls=row[4] or [],
    )

@app.post("/vehicles", response_model=VehicleDetail, status_code=201)
def create_vehicle(payload: VehicleCreate):
    vin = payload.vin.strip()
    manufacturer = payload.manufacturer.strip()
    model = payload.model.strip()
    description = payload.description.strip()
    image_urls = [u.strip() for u in payload.image_urls if u and u.strip()]

    if not vin or not manufacturer or not model or not description:
        raise HTTPException(status_code=400, detail="Missing required fields")

    with get_conn() as conn:
        with conn.cursor() as cur:
            try:
                cur.execute(
                    """
                    insert into public.vehicles (vin, manufacturer, model, description, image_urls)
                    values (%s, %s, %s, %s, %s)
                    returning vin, manufacturer, model, description, image_urls
                    """,
                    (vin, manufacturer, model, description, image_urls),
                )
                row = cur.fetchone()
                conn.commit()
            except Exception as e:
                conn.rollback()
                msg = str(e).lower()
                if "duplicate key" in msg or "unique" in msg:
                    raise HTTPException(status_code=409, detail="VIN already exists")
                raise

    return VehicleDetail(
        vin=row[0], manufacturer=row[1], model=row[2], description=row[3], image_urls=row[4] or []
    )
