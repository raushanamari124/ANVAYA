import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/backend/config/supabaseAdmin";
import { getRegParentId } from "@/backend/utils/security";
import { ALLOWED_RELATIONS, type Step2Body } from "./types";

export async function handleStep2(body: Step2Body) {
  const parentId = await getRegParentId();
  if (!parentId) {
    return NextResponse.json(
      { error: "Session expire ho gaya. Step 1 se dobara shuru karein." },
      { status: 401 }
    );
  }

  const { child_contact, relation } = body || {};

  if (typeof child_contact !== "string" || child_contact.trim().length < 5) {
    return NextResponse.json(
      { error: "Child ka phone ya email zaroori hai" },
      { status: 400 }
    );
  }

  if (!ALLOWED_RELATIONS.includes(relation as (typeof ALLOWED_RELATIONS)[number])) {
    return NextResponse.json({ error: "Sahi relation select karein" }, { status: 400 });
  }

  const { data: parent, error: parentErr } = await supabaseAdmin
    .from("parents_basic_details")
    .select("family_id")
    .eq("id", parentId)
    .single();

  if (parentErr || !parent) {
    return NextResponse.json({ error: "Parent record nahi mila" }, { status: 404 });
  }

  const { error: linkError } = await supabaseAdmin
    .from("parent_family_connections")
    .upsert(
      {
        parent_id: parentId,
        family_id: parent.family_id,
        child_contact: child_contact.trim(),
        relation,
        link_status: "pending",
      },
      { onConflict: "parent_id,child_contact" }
    );

  if (linkError) throw linkError;

  await supabaseAdmin
    .from("parents_basic_details")
    .update({ registration_step: 2 })
    .eq("id", parentId);

  return NextResponse.json({ success: true });
}
