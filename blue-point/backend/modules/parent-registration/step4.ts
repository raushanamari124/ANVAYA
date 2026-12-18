import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/backend/config/supabaseAdmin";
import { getRegParentId, clearRegSession } from "@/backend/utils/security";
import type { Step4Body } from "./types";

export async function handleStep4(body: Step4Body) {
  const parentId = await getRegParentId();
  if (!parentId) {
    return NextResponse.json(
      { error: "Session expire ho gaya. Step 1 se dobara shuru karein." },
      { status: 401 }
    );
  }

  const {
    share_medicine_status,
    share_mood_checkin,
    share_location_sos,
    dpdp_consent,
  } = body || {};

  if (dpdp_consent !== true) {
    return NextResponse.json(
      { error: "DPDP consent dena zaroori hai" },
      { status: 400 }
    );
  }

  const { error: consentError } = await supabaseAdmin
    .from("parent_privacy_consents")
    .upsert(
      {
        parent_id: parentId,
        share_medicine_status: !!share_medicine_status,
        share_mood_checkin: !!share_mood_checkin,
        share_location_sos: !!share_location_sos,
        dpdp_consent: true,
        consented_at: new Date().toISOString(),
      },
      { onConflict: "parent_id" }
    );

  if (consentError) throw consentError;

  const { error: parentError } = await supabaseAdmin
    .from("parents_basic_details")
    .update({ registration_step: 4, is_completed: true })
    .eq("id", parentId);

  if (parentError) throw parentError;

  // Registration complete — session cookie clear
  await clearRegSession();

  return NextResponse.json({ success: true });
}
