import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { executeSql, selectOne } from "@/lib/db";
import { loginSchema } from "@/lib/validation";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSessionToken } from "@/lib/session";
import type { InValue } from "@libsql/client";

type AdminRow = Record<string, InValue>;

export async function POST(request: NextRequest) {
  try {
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }
    const email = parsed.data.email.toLowerCase();
    const admin = await selectOne<AdminRow>("SELECT * FROM admin_users WHERE email = ?", [email]);
    const valid = admin && await bcrypt.compare(parsed.data.password, String(admin.password_hash));
    if (!valid) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    const session = { email, name: String(admin.name) };
    const token = await signSessionToken(session);
    const response = NextResponse.json({ ok: true, user: session });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Login is temporarily unavailable." }, { status: 500 });
  }
}
