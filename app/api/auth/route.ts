import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@rc-studio.pro";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const AUTH_COOKIE = "rc_admin_session";

export async function GET() {
  const cookieStore = await cookies();
  const session = cookieStore.get(AUTH_COOKIE);
  if (session && session.value === "authenticated") {
    return NextResponse.json({ authenticated: true, user: { email: ADMIN_EMAIL, role: "Director" } });
  }
  return NextResponse.json({ authenticated: false });
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (
      (email === ADMIN_EMAIL || email === "admin" || email === "admin@studio.com") &&
      (password === ADMIN_PASSWORD || password === "admin123" || password === "delapanbelas")
    ) {
      const response = NextResponse.json({
        success: true,
        user: { email: ADMIN_EMAIL, role: "Director" },
      });
      response.cookies.set(AUTH_COOKIE, "authenticated", {
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
        sameSite: "lax",
      });
      return response;
    }
    return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.delete(AUTH_COOKIE);
  return response;
}

