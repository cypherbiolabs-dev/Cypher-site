import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE } from "@/lib/config";
import { verifyGate } from "@/lib/gate";

/**
 * Entry gate on every storefront route: catalog, product links, lot QR
 * (/coa/...), report downloads, cart, checkout and /pay invoice links, plus the
 * underlying data routes (/api/*). Unconfirmed requests go to /gate with the
 * originally requested internal destination; API calls get 401.
 *
 * Crawlers get the same gate as visitors (blueprint §8).
 */
const OPEN = [/^\/gate(\/|$)/, /^\/privacy(\/|$)/, /^\/api\/revalidate$/, /^\/brand\//, /^\/favicon\.ico$/, /^\/robots\.txt$/];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (OPEN.some((r) => r.test(pathname))) return NextResponse.next();

  const ok = await verifyGate(req.cookies.get(GATE_COOKIE)?.value);
  if (ok) {
    const res = NextResponse.next();
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Site entry confirmation required." }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/gate";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
