export const STAGING_HOSTNAMES = new Set([
  "staging.platelabstudio.com",
  "staging.theplatelab.site",
  "staging.theplatelab.studio",
]);

export const COMING_SOON_HOSTNAMES = new Set([
  "platelabstudio.com",
  "www.platelabstudio.com",
  "theplatelab.studio",
  "www.theplatelab.studio",
]);

const LEGACY_WEB_HOST_REDIRECTS = new Map([
  ["theplatelab.site", "platelabstudio.com"],
  ["www.theplatelab.site", "platelabstudio.com"],
  ["www.platelabstudio.com", "platelabstudio.com"],
  ["theplatelab.studio", "platelabstudio.com"],
  ["www.theplatelab.studio", "platelabstudio.com"],
  ["staging.theplatelab.site", "staging.platelabstudio.com"],
  ["staging.theplatelab.studio", "staging.platelabstudio.com"],
]);

export function hostnameFromHost(host: string | null | undefined): string {
  if (!host) return "";

  try {
    return new URL(`http://${host}`).hostname.toLowerCase();
  } catch {
    return host.split(":", 1)[0]?.toLowerCase() ?? "";
  }
}

export function isStagingHostname(hostname: string): boolean {
  return STAGING_HOSTNAMES.has(hostname.toLowerCase());
}

export function isComingSoonHostname(hostname: string, hold = process.env.PLATELAB_COMING_SOON): boolean {
  return hold === "true" && COMING_SOON_HOSTNAMES.has(hostname.toLowerCase());
}

export function isLaunchAccountPath(pathname: string): boolean {
  return ["/login", "/forgot-password", "/reset-password", "/auth/callback", "/auth/confirm", "/account"].includes(pathname);
}

export function canonicalWebHostname(hostname: string): string | null {
  return LEGACY_WEB_HOST_REDIRECTS.get(hostname.toLowerCase()) ?? null;
}

/** Editorial pages and their dedicated media are public during the studio launch. */
export function isPublicEditorialPath(pathname: string): boolean {
  return pathname === "/blog" || pathname.startsWith("/blog/") ||
    pathname.startsWith("/media/blog/") || ["/robots.txt", "/sitemap.xml"].includes(pathname);
}
