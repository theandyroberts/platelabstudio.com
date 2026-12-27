import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";

function request(host: string, path = "/") {
  return new NextRequest(`https://${host}${path}`, { headers: { host } });
}

test("live production opens the catalog, retires the placeholder and protects projects", async t => {
  const previous = process.env;
  t.after(() => { process.env = previous; });
  process.env = { ...previous, PLATELAB_COMING_SOON: "false", NEXT_PUBLIC_SUPABASE_URL: "https://example.test", NEXT_PUBLIC_SUPABASE_ANON_KEY: "test" };
  for (const path of ["/", "/browse", "/license", "/login"]) {
    const response = await middleware(request("platelabstudio.com", path));
    assert.equal(response.headers.get("x-middleware-next"), "1", path);
    assert.equal(response.headers.get("x-middleware-rewrite"), null);
  }
  const old = await middleware(request("platelabstudio.com", "/coming-soon"));
  assert.equal(old.headers.get("location"), "https://platelabstudio.com/");
  const projects = await middleware(request("platelabstudio.com", "/projects"));
  assert.equal(projects.headers.get("location"), "https://platelabstudio.com/login?next=%2Fprojects");
});

function holdSite(t: import("node:test").TestContext) {
  const previous = process.env;
  t.after(() => { process.env = previous; });
  process.env = { ...previous, PLATELAB_COMING_SOON: "true", AUTH_ACCOUNTS_ENABLED: "false" };
}

test("on hold, production routes stay on the launch page without a Supabase connection", async t => {
  holdSite(t);
  for (const path of ["/", "/browse", "/admin", "/login", "/api/reserve"]) {
    const response = await middleware(request("platelabstudio.com", path));
    assert.equal(response.headers.get("x-middleware-rewrite"), "https://platelabstudio.com/coming-soon");
    assert.equal(response.headers.get("location"), null);
  }
  const page = await middleware(request("platelabstudio.com", "/coming-soon"));
  assert.equal(page.headers.get("x-middleware-next"), "1");
  assert.equal(page.headers.get("x-middleware-rewrite"), null);
});

test("legacy and www redirects preserve paths and queries", async () => {
  for (const host of ["theplatelab.site", "www.theplatelab.site", "theplatelab.studio", "www.theplatelab.studio", "www.platelabstudio.com"]) {
    const response = await middleware(request(host, "/browse?q=city%20night&stage=led-volume"));
    assert.equal(response.status, 308);
    assert.equal(response.headers.get("location"), "https://platelabstudio.com/browse?q=city%20night&stage=led-volume");
  }
  for (const host of ["staging.theplatelab.site", "staging.theplatelab.studio"]) {
    const response = await middleware(request(host, "/auth/callback?code=test"));
    assert.equal(response.headers.get("location"), "https://staging.platelabstudio.com/auth/callback?code=test");
  }
});

test("production routing honors the proxy hostname", async t => {
  holdSite(t);
  const response = await middleware(new NextRequest("http://localhost:3000/browse", {
    headers: { host: "localhost:3000", "x-forwarded-host": "PLATELABSTUDIO.COM:443" },
  }));
  assert.equal(response.headers.get("x-middleware-rewrite"), "http://localhost:3000/coming-soon");
});

test("public blog, captions and video pass through without a catalog session", async t => {
  holdSite(t);
  for (const path of ["/blog", "/blog/lab-update-november-2026", "/media/blog/lab-update-november-2026-v8.mp4", "/media/blog/lab-update-november-2026-v8.vtt", "/robots.txt", "/sitemap.xml"]) {
    const response = await middleware(request("platelabstudio.com", path));
    assert.equal(response.headers.get("x-middleware-next"), "1", path);
    assert.equal(response.headers.get("x-middleware-rewrite"), null, path);
  }
});

test("editorial access does not open catalog, account or other media routes", async t => {
  holdSite(t);
  for (const path of ["/blog-admin", "/media/blog-private/file.mp4", "/media/site/private.mp4", "/plate/PL123", "/order", "/account"]) {
    const response = await middleware(request("platelabstudio.com", path));
    assert.equal(response.headers.get("x-middleware-rewrite"), "https://platelabstudio.com/coming-soon", path);
  }
  const response = await middleware(request("www.platelabstudio.com", "/blog/lab-update-november-2026"));
  assert.equal(response.headers.get("location"), "https://platelabstudio.com/blog/lab-update-november-2026");
});
