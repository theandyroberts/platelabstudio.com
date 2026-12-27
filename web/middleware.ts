import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { isStaticAssetPath } from "@/lib/staticAssetPath";
import {
  canonicalWebHostname,
  hostnameFromHost,
  isComingSoonHostname,
  isLaunchAccountPath,
  isPublicEditorialPath,
} from "@/lib/siteHosts";

export async function middleware(request: NextRequest) {
  const hostname = hostnameFromHost(
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
  );
  const canonicalHostname = canonicalWebHostname(hostname);

  if (canonicalHostname) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.protocol = "https";
    redirectUrl.hostname = canonicalHostname;
    redirectUrl.port = "";
    return NextResponse.redirect(redirectUrl, 308);
  }

  // Published editorial pages have no catalog or authentication dependency.
  if (isPublicEditorialPath(request.nextUrl.pathname)) return NextResponse.next();

  const onHold = isComingSoonHostname(hostname);
  if (!onHold && request.nextUrl.pathname === "/coming-soon") {
    const home = request.nextUrl.clone();
    home.pathname = "/";
    return NextResponse.redirect(home);
  }
  if (onHold && !(process.env.AUTH_ACCOUNTS_ENABLED === "true" && isLaunchAccountPath(request.nextUrl.pathname))) {
    // The launch site stays independent of Supabase, including its direct URL.
    return request.nextUrl.pathname === "/coming-soon"
      ? NextResponse.next()
      : NextResponse.rewrite(new URL("/coming-soon", request.url));
  }

  // The local composite review reads generated files and needs no catalog DB.
  // Keep the exception restricted to loopback and these public review assets.
  if (process.env.PLATELAB_COMPOSITE_REVIEW === "1" &&
      ["127.0.0.1", "localhost", "[::1]"].includes(hostname) &&
      ["/review", "/api/composite-review", "/api/composite-feedback", "/media/composite", "/stage"].some(prefix => request.nextUrl.pathname === prefix || request.nextUrl.pathname.startsWith(prefix + "/"))) {
    return NextResponse.next();
  }

  // Host rules above still apply. Past them, public files need no session:
  // refreshing it would put an Auth round trip in front of every video
  // segment, model and viewer script a signed-in visitor requests.
  if (isStaticAssetPath(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|auth-emails/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
