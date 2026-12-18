import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/backend/config/supabaseAdmin";
import { setRegSession, getRegParentId } from "@/backend/utils/security";
import { ALLOWED_AGE_GROUPS, type Step1Body } from "./types";

export async function handleStep1(body: Step1Body) {
  const { full_name, phone, age_group, city_pincode } = body || {};

  if (typeof full_name !== "string" || full_name.trim().length < 2) {
    return NextResponse.json({ error: "Full name zaroori hai" }, { status: 400 });
  }

  const cleanPhone = typeof phone === "string" ? phone.replace(/\s+/g, "") : "";
  if (!/^\+91[6-9]\d{9}$/.test(cleanPhone)) {
    return NextResponse.json(
      { error: "Sahi phone number daalein (+91XXXXXXXXXX)" },
      { status: 400 }
    );
  }

  if (!ALLOWED_AGE_GROUPS.includes(age_group as (typeof ALLOWED_AGE_GROUPS)[number])) {
    return NextResponse.json({ error: "Sahi age group select karein" }, { status: 400 });
  }

  const cleanPincode = typeof city_pincode === "string" ? city_pincode.trim() : "";
  if (!/^[1-9][0-9]{5}$/.test(cleanPincode)) {
    return NextResponse.json({ error: "Sahi 6-digit pincode daalein" }, { status: 400 });
  }

  const existingParentId = await getRegParentId();

  let data: { id: string; family_id: string } | null = null;
  let error: { code?: string; message?: string } | null = null;

  if (existingParentId) {
    // Back jaakar edit karne par existing row update karo
    const updateRes = await supabaseAdmin
      .from("parents_basic_details")
      .update({
        full_name: full_name.trim(),
        phone: cleanPhone,
        age_group,
        city_pincode: cleanPincode,
        registration_step: 1,
      })
      .eq("id", existingParentId)
      .select("id, family_id")
      .maybeSingle();

    data = updateRes.data;
    error = updateRes.error;
  }

  // Agar cookie nahi thi ya stale cookie ki wajah se row nahi mili, toh naya insert karo
  if (!existingParentId || (!data && !error)) {
    const insertRes = await supabaseAdmin
      .from("parents_basic_details")
      .insert({
        full_name: full_name.trim(),
        phone: cleanPhone,
        age_group,
        city_pincode: cleanPincode,
        registration_step: 1,
      })
      .select("id, family_id")
      .single();

    data = insertRes.data;
    error = insertRes.error;
  }

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Yeh phone number pehle se registered hai" },
        { status: 409 }
      );
    }
    throw error;
  }

  if (!data) {
    return NextResponse.json({ error: "Parent record save nahi ho paya" }, { status: 500 });
  }

  // Session refresh / set (2 hours)
  await setRegSession(data.id);

  return NextResponse.json({
    success: true,
    family_id: data.family_id,
  });
}
