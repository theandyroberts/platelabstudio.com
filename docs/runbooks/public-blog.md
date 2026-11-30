# Public studio journal

The launch deployment serves `/blog` and `/blog/lab-update-november-2026`
alongside the coming-soon homepage. The launch page links to the journal. These
editorial routes, `/robots.txt`, `/sitemap.xml` and `/media/blog/` are independent
of catalog authentication; other launch routes keep the existing gate.

The November article embeds the 218-second lab update with captions, chapter
buttons and a transcript. Revision 9 highlights the three product boxes at
175.26, 181.76 and 184.66 seconds, then brings them together at 190.14 seconds.

Provision these versioned runtime files before starting the public container:

- `/srv/platelab-coolify/public-media/blog/lab-update-november-2026-v9.mp4`
- `/srv/platelab-coolify/public-media/blog/lab-update-november-2026-v9.jpg`
- `/srv/platelab-coolify/public-media/blog/lab-update-november-2026-v9.vtt`

The media directory is already mounted at `/app/web/public/media`. Assets stay
out of Git. Authoring master and reproducible renderer live in the project's
`brag-output-v9/` folder. Do not publish its private planning brief or work files.

Build from main with `NEXT_PUBLIC_SITE_URL=https://platelabstudio.com`. Deploy
only the public application `l8ibin8t2epih7cvazluqq6c`, keeping its existing
runtime environment, routing labels and mounts. Smoke-test on a loopback port
with `Host: platelabstudio.com` before replacing the running image. Keep a
root-only Compose backup and the previous image for rollback. Staging is a
separate release and is not changed by publishing this article.

Verify the homepage and journal link, article, caption MIME type, video range
requests, chapter seeking and the guarded catalog routes. The website uses the
existing Listmonk signup form; publishing the article does not send mail.

Revision 9 removes the on-screen budget and the article’s budget sentence. The
legacy v8 media URL also serves the clean video so an older link does not expose
the removed text. Private budgeting and research-priority discussions remain
outside the public update.

## Mobile delivery (November 30)

The player offers native HLS first and a simple progressive MP4 fallback, plus
an always-visible direct video link. HLS has 360p, 720p and 1080p H.264/AAC VOD
renditions with aligned keyframes. Delivery copies contain only video and audio;
WebVTT captions and chapter buttons remain on the page. The MP4 uses 720p,
8-bit limited-range BT.709 and fast-start metadata. The creative master is
unchanged and still excludes the budget line.

Runtime files under the existing media mount:

- `blog/lab-update-november-2026-stream-v1/master.m3u8` and its three rendition folders
- `blog/lab-update-november-2026-mobile-v1.mp4`

The encoder and segment checks are preserved under
`brag-output-v9/work/mobile-delivery/`. A cold-start chapter click waits for
metadata before seeking. An HLS failure can fall back to the progressive file;
the direct link remains usable without the embedded player.

The reported iPhone failure was a black player with no duration. HTTP byte-range
responses were healthy, and the original MP4 decoded using macOS AVFoundation;
the exact device-specific cause was not reproduced. Validate the replacement
on the affected phone as well as native HLS playback and HTTP delivery.
