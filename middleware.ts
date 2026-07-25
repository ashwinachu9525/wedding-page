import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get("host") || "";

  // Ignore static assets, next internal routes, and API endpoints
  if (
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/static") ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/auth") ||
    url.pathname.startsWith("/super-admin") ||
    url.pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // System default domains
  const defaultDomains = [
    "localhost",
    "127.0.0.1",
    "vivahaluxe.com",
    "wedding-page.vercel.app",
    "vercel.app"
  ];

  const isDefaultDomain = defaultDomains.some(
    (d) => hostname.toLowerCase().includes(d) || hostname.toLowerCase().endsWith(`.${d}`)
  );

  // If request is from a custom domain (e.g. sahalandsahala.com or www.sahalandsahala.com)
  if (!isDefaultDomain) {
    try {
      const cleanHost = hostname.toLowerCase().replace(/^www\./, "");
      const origin = url.origin;

      // Query internal API to resolve custom domain to slug
      const res = await fetch(`${origin}/api/invitations?domain=${encodeURIComponent(cleanHost)}`, {
        headers: { "x-middleware-lookup": "1" },
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.slug) {
          // Rewrite to /invite/[slug]
          return NextResponse.rewrite(new URL(`/invite/${data.slug}${url.pathname === "/" ? "" : url.pathname}`, request.url));
        }
      }
    } catch (err) {
      console.warn("[middleware custom domain rewrite error]", err);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
