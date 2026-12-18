import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/backend/config/supabaseAdmin";
import { setRegSession } from "@/backend/utils/security";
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

  const { data, error } = await supabaseAdmin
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

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Yeh phone number pehle se registered hai" },
        { status: 409 }
      );
    }
    throw error;
  }

  await setRegSession(data.id);

  return NextResponse.json({
    success: true,
    family_id: data.family_id,
  });
}
