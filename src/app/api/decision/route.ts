import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { agent, decision, risk_score, input, output } = body;

    const { error } = await supabaseServer
      .from("decisions")
      .insert({
        agent,
        decision,
        risk_score,
        input_json: input || {},
        output_json: output || {},
      });

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Ingest API error:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { data, error } = await supabaseServer
      .from("decisions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
       console.error("Supabase fetch error:", error);
       return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    
    return NextResponse.json(data);
  } catch (err) {
    console.error("Fetch API error:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
