import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { studentSchema } from "@/lib/validation";
import { deleteStudent, getStudent, updateStudent } from "@/lib/students";
import { audit } from "@/lib/audit";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, context: Context) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  if (!await getStudent(id)) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  const parsed = studentSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  try {
    const student = await updateStudent({ ...parsed.data, id });
    await audit(admin.email, "update", "student", id);
    return NextResponse.json({ item: student });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("UNIQUE")) {
      return NextResponse.json({ error: "This roll and registration combination already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Student could not be saved." }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, context: Context) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await deleteStudent(id);
  await audit(admin.email, "delete", "student", id);
  return NextResponse.json({ ok: true });
}
