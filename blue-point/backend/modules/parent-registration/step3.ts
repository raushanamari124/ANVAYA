import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/backend/config/supabaseAdmin";
import { getRegParentId } from "@/backend/utils/security";
import type { Step3Body, MedicationInput } from "./types";

const ALLOWED_ILLNESSES = [
  "Diabetes (Sugar)",
  "Blood Pressure",
  "Heart Disease",
  "Asthma",
  "Arthritis",
  "None",
] as const;

export async function handleStep3(body: Step3Body) {
  const parentId = await getRegParentId();
  if (!parentId) {
    return NextResponse.json(
      { error: "Session expire ho gaya. Step 1 se dobara shuru karein." },
      { status: 401 }
    );
  }

  const { illnesses = [], medications = [] } = body || {};

  // Valid illnesses filter + unique
  const cleanIllnesses = Array.from(
    new Set(
      (Array.isArray(illnesses) ? illnesses : []).filter((i) =>
        ALLOWED_ILLNESSES.includes(i as (typeof ALLOWED_ILLNESSES)[number])
      )
    )
  );

  // Agar "None" select hai toh baaki illnesses hata do
  const finalIllnesses = cleanIllnesses.includes("None")
    ? ["None"]
    : cleanIllnesses;

  // Valid medications filter (name zaroori, max length DB constraint ke hisaab se)
  const validMeds = (Array.isArray(medications) ? medications : [])
    .filter((m: MedicationInput) => typeof m?.medicine_name === "string" && m.medicine_name.trim().length > 0)
    .map((m: MedicationInput) => ({
      parent_id: parentId,
      medicine_name: m.medicine_name.trim().slice(0, 150),
      dosage: m.dosage?.trim() ? m.dosage.trim().slice(0, 100) : null,
    }));

  // Back/Edit par duplicate na ho — pehle purana delete
  await supabaseAdmin.from("parent_illnesses").delete().eq("parent_id", parentId);
  await supabaseAdmin.from("parent_medications").delete().eq("parent_id", parentId);

  if (finalIllnesses.length > 0) {
    const illnessRows = finalIllnesses.map((illness) => ({
      parent_id: parentId,
      illness,
    }));
    const { error: illError } = await supabaseAdmin
      .from("parent_illnesses")
      .insert(illnessRows);
    if (illError) throw illError;
  }

  if (validMeds.length > 0) {
    const { error: medError } = await supabaseAdmin
      .from("parent_medications")
      .insert(validMeds);
    if (medError) throw medError;
  }

  await supabaseAdmin
    .from("parents_basic_details")
    .update({ registration_step: 3 })
    .eq("id", parentId);

  return NextResponse.json({ success: true });
}
