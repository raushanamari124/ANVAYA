import { NextResponse } from "next/server";
import { handleStep1 } from "./step1";
import { handleStep2 } from "./step2";
import { handleStep3 } from "./step3";
import { handleStep4 } from "./step4";

export async function handleParentRegister(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const step = Number(body?.step);

    switch (step) {
      case 1:
        return await handleStep1(body);
      case 2:
        return await handleStep2(body);
      case 3:
        return await handleStep3(body);
      case 4:
        return await handleStep4(body);
      default:
        return NextResponse.json({ error: "Invalid step" }, { status: 400 });
    }
  } catch (err: any) {
    console.error("[Parent Register Error]", err);
    const message =
      err?.message ||
      err?.details ||
      err?.hint ||
      (typeof err === "string" ? err : JSON.stringify(err)) ||
      "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
