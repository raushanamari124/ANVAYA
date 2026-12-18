import { handleParentRegister } from "@/backend/modules/parent-registration/handler";

export async function POST(req: Request) {
  return handleParentRegister(req);
}
