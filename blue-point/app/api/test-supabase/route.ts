import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return NextResponse.json({
      connected: false,
      reason: "Environment variables missing",
      hasUrl: !!url,
      hasKey: !!key,
    });
  }

  try {
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from("parents_basic_details")
      .select("id")
      .limit(1);

    if (error) {
      return NextResponse.json({
        connected: false,
        reason: "Supabase query error",
        error,
      });
    }

    return NextResponse.json({
      connected: true,
      message: "Supabase successfully connected!",
      urlUsed: url,
      sample: data,
    });
  } catch (err: any) {
    return NextResponse.json({
      connected: false,
      reason: "Network fetch failed",
      message: err?.message,
      cause: err?.cause
        ? {
            code: err.cause.code,
            errno: err.cause.errno,
            syscall: err.cause.syscall,
            hostname: err.cause.hostname,
          }
        : null,
    });
  }
}
