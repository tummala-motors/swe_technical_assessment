#!/usr/bin/env python3
"""
Seed Supabase/Postgres with vehicles from assets/swe_technical_assessment_data.csv

Requirements:
  pip install psycopg[binary] python-dotenv

Usage:
  DATABASE_URL="postgresql://..." python backend/scripts/seed.py
or:
  create backend/.env with DATABASE_URL=... then run:
  python backend/scripts/seed.py
"""

from __future__ import annotations

import csv
import os
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from dotenv import load_dotenv
import psycopg


REPO_ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = REPO_ROOT / "assets" / "swe_technical_assessment_data.csv"


def to_int(value: Optional[str]) -> Optional[int]:
    if value is None:
        return None
    s = value.strip()
    if s == "":
        return None
    # Some CSVs include commas or decimals; handle common cases safely.
    s = s.replace(",", "")
    try:
        return int(float(s))
    except ValueError:
        return None


def split_csv_list(value: Optional[str]) -> List[str]:
    if not value:
        return []
    # PhotoURLs and Equipments appear to be comma-separated strings in the CSV.
    return [part.strip() for part in value.split(",") if part.strip()]


def as_uuid_or_none(value: Optional[str]) -> Optional[str]:
    """Return string UUID if it looks like a UUID, else None.
    psycopg can cast it to uuid server-side.
    """
    if not value:
        return None
    s = value.strip()
    if len(s) != 36:
        return None
    # Simple structural check: 8-4-4-4-12 hex-ish
    parts = s.split("-")
    if [len(p) for p in parts] != [8, 4, 4, 4, 12]:
        return None
    hexchars = set("0123456789abcdefABCDEF")
    if any(ch not in hexchars for ch in s.replace("-", "")):
        return None
    return s


def load_rows(csv_path: Path) -> List[Dict[str, str]]:
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV not found at: {csv_path}")
    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        rows = [r for r in reader]
    if not rows:
        raise RuntimeError("CSV is empty or could not be parsed.")
    return rows


def detect_optional_columns(conn: psycopg.Connection) -> set[str]:
    """Inspect public.vehicles columns so the seed script works with either
    minimal or extended schema.
    """
    with conn.cursor() as cur:
        cur.execute(
            """
            select column_name
            from information_schema.columns
            where table_schema='public' and table_name='vehicles'
            """
        )
        return {r[0] for r in cur.fetchall()}


def build_insert_statement(available_cols: set[str]) -> Tuple[str, List[str]]:
    """
    Build an INSERT ... ON CONFLICT statement that only references columns that exist.

    Always requires these columns:
      vin, manufacturer, model, description, image_urls
    """
    required = ["vin", "manufacturer", "model", "description", "image_urls"]
    for col in required:
        if col not in available_cols:
            raise RuntimeError(
                f"Your public.vehicles table is missing required column: {col}"
            )

    optional_candidates = [
        "year",
        "trim",
        "price",
        "mileage",
        "condition",
        "stock_number",
        "exterior_color",
        "interior_color",
        "transmission",
        "fuel_type",
        "vdp_url",
        "equipments",
        "dealer_name",
        "source_vehicle_id",
    ]
    cols = required + [c for c in optional_candidates if c in available_cols]

    # Build placeholders and update list (skip vin on update)
    col_list = ", ".join(cols)
    placeholders = ", ".join([f"%({c})s" for c in cols])

    update_assignments = []
    for c in cols:
        if c == "vin":
            continue
        if c == "updated_at" or c == "created_at":
            continue
        update_assignments.append(f"{c} = excluded.{c}")

    # If updated_at exists, bump it
    if "updated_at" in available_cols:
        update_assignments.append("updated_at = now()")

    update_sql = ", ".join(update_assignments)

    sql = f"""
    insert into public.vehicles ({col_list})
    values ({placeholders})
    on conflict (vin) do update set
      {update_sql}
    """
    return sql, cols


def row_to_params(row: Dict[str, str], available_cols: set[str]) -> Dict[str, Any]:
    # Map from CSV headers.
    vin = (row.get("VIN") or "").strip()
    manufacturer = (row.get("Make") or "").strip()
    model = (row.get("Model") or "").strip()
    description = (row.get("WebAdDescription") or "").strip()
    image_urls = split_csv_list(row.get("PhotoURLs"))

    if not vin:
        raise ValueError("Missing VIN in row.")
    if not manufacturer:
        manufacturer = "Unknown"
    if not model:
        model = "Unknown"
    if not description:
        description = "No description"

    params: Dict[str, Any] = {
        "vin": vin,
        "manufacturer": manufacturer,
        "model": model,
        "description": description,
        "image_urls": image_urls,
    }

    # Optional mappings if those columns exist in your table.
    if "year" in available_cols:
        params["year"] = to_int(row.get("Year"))
    if "trim" in available_cols:
        params["trim"] = (row.get("Trim") or "").strip() or None
    if "price" in available_cols:
        params["price"] = to_int(row.get("Price"))
    if "mileage" in available_cols:
        params["mileage"] = to_int(row.get("Mileage"))
    if "condition" in available_cols:
        params["condition"] = (row.get("Condition") or "").strip() or None
    if "stock_number" in available_cols:
        params["stock_number"] = (row.get("Stock Number") or "").strip() or None
    if "exterior_color" in available_cols:
        params["exterior_color"] = (row.get("Exterior Color") or "").strip() or None
    if "interior_color" in available_cols:
        params["interior_color"] = (row.get("Interior Color") or "").strip() or None
    if "transmission" in available_cols:
        params["transmission"] = (row.get("Transmission") or "").strip() or None
    if "fuel_type" in available_cols:
        params["fuel_type"] = (row.get("Fuel Type") or "").strip() or None
    if "vdp_url" in available_cols:
        params["vdp_url"] = (row.get("VDP") or "").strip() or None
    if "equipments" in available_cols:
        params["equipments"] = split_csv_list(row.get("Equipments"))
    if "dealer_name" in available_cols:
        params["dealer_name"] = (row.get("DealerName") or "").strip() or None
    if "source_vehicle_id" in available_cols:
        params["source_vehicle_id"] = as_uuid_or_none(row.get("Vehicle ID"))

    return params


def main() -> int:
    load_dotenv(REPO_ROOT / "backend" / ".env")

    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        print("ERROR: DATABASE_URL is not set.", file=sys.stderr)
        print(
            "Set it in backend/.env or export it in your shell.\n"
            "Example:\n"
            '  export DATABASE_URL="postgresql://postgres:..."\n',
            file=sys.stderr,
        )
        return 1

    rows = load_rows(CSV_PATH)

    # Supabase commonly requires SSL; psycopg will usually negotiate it automatically.
    # If you hit SSL errors, set ?sslmode=require on the DATABASE_URL.
    with psycopg.connect(db_url) as conn:
        conn.execute("select 1;")  # sanity
        available_cols = detect_optional_columns(conn)
        insert_sql, used_cols = build_insert_statement(available_cols)

        inserted = 0
        updated = 0
        skipped = 0

        with conn.cursor() as cur:
            for idx, row in enumerate(rows, start=1):
                try:
                    params = row_to_params(row, available_cols)
                except Exception as e:
                    skipped += 1
                    print(f"[skip row {idx}] {e}", file=sys.stderr)
                    continue

                # Execute upsert; Postgres doesn't directly tell insert vs update without extra RETURNING logic.
                # We'll do a simple approach: attempt insert, count total affected row as 1 either way.
                cur.execute(insert_sql, params)
                # rowcount is 1 for both insert/update in this upsert pattern
                inserted += 1

        conn.commit()

    print(f"Seed complete. Processed={len(rows)} upserted={inserted} skipped={skipped}")
    print(f"CSV: {CSV_PATH}")
    print(f"Columns used: {', '.join(used_cols)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())