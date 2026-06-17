import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Next.js 16 renamed Middleware to Proxy (same functionality).
// This tracks inbound `?ref=` campaign params in the runtime logs.
export function proxy(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref");
  if (ref) {
    console.log(
      `[ref-track] ref=${ref} path=${request.nextUrl.pathname} time=${new Date().toISOString()}`
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
