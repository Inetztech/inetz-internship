import { NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { connectToDatabase } from "@/lib/db";
import Enrollment from "@/models/Enrollment";
import "@/models/user";

export async function GET(req: Request) {
  const auth = await requireRole("admin", "super_admin");
  if (auth.error) return auth.error;
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[a-f\d]{24}$/i.test(id)) return NextResponse.json({ error: "Invalid enrollment." }, { status: 400 });
  try {
    await connectToDatabase();
    const enrollment = await Enrollment.findById(id).populate("userId", "name").lean();
    const user = enrollment?.userId as unknown as { name?: string } | undefined;
    if (!user?.name) return NextResponse.json({ error: "Student record not found." }, { status: 404 });
    return NextResponse.json({ name: user.name }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load student details." }, { status: 500 });
  }
}
