import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function serializePayload(payload: {
  VIN: string;
  Make: string;
  Model: string;
  Description: string;
}) {
  return [
    payload.VIN,
    payload.Make,
    payload.Model,
    payload.Description,
  ]
    .map(v => v.trim())
    .join("::");
}

function hashString(input: string): string {
  let hash = 0x811c9dc5;

  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = (hash * 0x01000193) >>> 0;
  }

  return hash.toString(16);
}

export async function GET() {
  const { data, error } = await supabase
    .from("cars_demo")
    .select("VIN, Description, Make, Model, PhotoURLs")
    .order("VIN", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(req: Request) {
  const body = await req.json();

  const photoUrls: string = Array.isArray(body.PhotoURLs)
        ? body.PhotoURLs.map((s: any) => String(s).trim()).filter(Boolean).join(",")
        : String(body.PhotoURLsText ?? "").split(/\r?\n/g).map(s => s.trim()).filter(Boolean).join(",");


  const payload = {
    VIN: body.VIN,
    Description: body.Description,
    Make: body.Make,
    Model: body.Model,
    PhotoURLs: photoUrls,
  };

  const realPayload = {
    id : hashString(serializePayload(payload)),
    ...payload
  }

  const { data, error } = await supabase
    .from("cars_demo")
    .insert(realPayload)
    .select("VIN, Description, Make, Model, PhotoURLs")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}