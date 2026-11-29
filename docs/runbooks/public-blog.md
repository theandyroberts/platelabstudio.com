# Public studio journal

The launch deployment serves `/blog` and `/blog/lab-update-november-2026`
alongside the coming-soon homepage. The launch page links to the journal. These
editorial routes, `/robots.txt`, `/sitemap.xml` and `/media/blog/` are independent
of catalog authentication; other launch routes keep the existing gate.

The November article embeds the 218-second lab update with captions, chapter
buttons and a transcript. Revision 8 highlights the three product boxes at
175.26, 181.76 and 184.66 seconds, then brings them together at 190.14 seconds.

Provision these versioned runtime files before starting the public container:

- `/srv/platelab-coolify/public-media/blog/lab-update-november-2026-v8.mp4`
- `/srv/platelab-coolify/public-media/blog/lab-update-november-2026-v8.jpg`
- `/srv/platelab-coolify/public-media/blog/lab-update-november-2026-v8.vtt`

The media directory is already mounted at `/app/web/public/media`. Assets stay
out of Git. Authoring master and reproducible renderer live in the project's
`brag-output-v8/` folder. Do not publish its private planning brief or work files.

Build from main with `NEXT_PUBLIC_SITE_URL=https://platelabstudio.com`. Deploy
only the public application `l8ibin8t2epih7cvazluqq6c`, keeping its existing
runtime environment, routing labels and mounts. Smoke-test on a loopback port
with `Host: platelabstudio.com` before replacing the running image. Keep a
root-only Compose backup and the previous image for rollback. Staging is a
separate release and is not changed by publishing this article.

Verify the homepage and journal link, article, caption MIME type, video range
requests, chapter seeking and the guarded catalog routes. The website uses the
existing Listmonk signup form; publishing the article does not send mail.
