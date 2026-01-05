import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ VIN: string }> }  
) {
  const { VIN } = await ctx.params;          
  const vin = decodeURIComponent(VIN);
  console.log(vin);
  const { data, error } = await supabase
    .from("cars_demo")
    .select("*")
    .eq("VIN", vin)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json(data);
}
