# The Plate Lab — public site & ingest pipeline

Storefront for 360×180 driving-plate environments captured on the Spheris
9-camera array (Meridian Live Stitch). Art directors browse, preview, reserve,
and license plates; the pipeline turns capture-day drops into a secure,
watermarked, metadata-rich catalog.

Design spec: [docs/specs/2026-06-10-platelab-design.md](docs/specs/2026-06-10-platelab-design.md)

## Layout

| Path | What |
| --- | --- |
| `shared/` | Catalog schema (zod) + SKU & pricing rules, used by both sides |
| `pipeline/` | Ingest CLI: drop → preflight → calibrated full-sphere stitch/QC → telemetry → AI enrichment → watermarked renditions → upload → catalog publish |
| `web/` | Next.js site: Supabase catalog, projects, imported detail with synchronized Lab 360, panorama, GPS/IMU and evidence |
| `viewer/` | Standalone Three.js LED-wall stage viewer; built into `web/public/stage/`, served at `/stage` |
| `sample-data/` | Drop staging, audit log, demo reservations (gitignored media) |

## Quick start

Requires **Node 22**. `main` is the shared development baseline for the full
product, including the latest imported detail page, stage viewer and ingest
pipeline. `main` is the single development branch for the website, coming-soon
page, viewer, composite ingest and team review. Use this checkout for ongoing
work; historical branches and exported folders are not alternate baselines.
See [local development](LOCAL_DEVELOPMENT.md) and the
[consolidation record](docs/runbooks/repository-baseline.md).

The website reads its catalog from Supabase, not `web/data/catalog.json`.
Configure `web/.env.local` from `web/.env.example` and provision the approved
import snapshots described below before starting the app.

```bash
npm ci
npm run build
npm run dev              # site at http://localhost:3000
npm test                 # pipeline unit tests
npm test -w web          # website unit tests
npm test --prefix viewer # stage viewer unit tests
```

`/stage` (the LED-wall stage viewer) is a committed static build. Browsing uses
the Supabase public configuration in `web/.env.local`; `/admin` also needs
`ADMIN_PASSWORD` (and `ADMIN_COOKIE_INSECURE=1` for localhost over http) plus
server-only Supabase admin configuration in `web/.env.local`. To edit the viewer
itself, run `npm ci --prefix viewer`, then `npm run build --prefix viewer` and
`npm run build:imported --prefix viewer` to update both committed static builds.

### Local preview of staging

`main` incorporates the full staging application from
`codex/imported-production-catalog` at revision `a016772`, plus the legacy MMM
import work. The public launch-page branch `agent/studio-coming-soon` is not the
full product baseline.

Use staging's public Supabase URL and anon/publishable key in `web/.env.local`.
Set `NEXT_PUBLIC_SITE_URL=http://localhost:3000` to keep authentication callbacks
local. For catalog assets with `/media/` paths, set `NEXT_PUBLIC_MEDIA_BASE_URL`
to the staging Supabase Storage `plate-previews` public bucket URL. This override
does not change already-hosted URLs or the composite-media rewrite.

Imported detail pages additionally require the matching approved JSON snapshots
under `web/public/media/imported-catalog/<release>/`. These runtime files are
provisioned from staging and remain ignored by Git. On the staging server the
source directory is
`/srv/platelab-coolify/public-media/imported-catalog/`. Ask the deployment
maintainer for read access or a snapshot archive; preserve its release directory
and filenames. The app validates snapshot identity and approval against each
catalog record. See [the imported catalog runbook](docs/runbooks/imported-catalog.md).
Composite videos stream through
the existing `/composite-review/media/` rewrite in `web/next.config.mjs`.

Run the quick-start commands above.
The app runs locally against staging data; this is not an offline database copy.
No admin or service-role key is required to browse published clips.

### Homepage showreel

The full homepage opens with the Spheris movie reel. “show the lab 360”
switches to the muted, looping Mustang Study14 reel. Its feature labels in
`web/lib/labReelCues.ts` use playback seconds and 320 × 180 reference coordinates.
Retiming or reframing the master requires updating those tracks.

Study14 is delivered as an adaptive bitrate
ladder, `/media/site/mustang-study14-reflections-stream-v1/` (360p to 1080p),
so it starts quickly and keeps playing on a slow connection; the single file
`/media/site/mustang-study14-reflections-browser-v1.mp4` (1920×1080, capped at
4 Mbps) is the fallback. Its poster is
`/media/site/mustang-study14-reflections-poster.jpg`. All are runtime assets under
`web/public/media/site/`, not Git assets, built from the 4K master by
`scripts/build-browser-previews.py --only hero` (see the
[imported catalog runbook](docs/runbooks/imported-catalog.md#browser-preview-derivatives)).
Provision them into the staging media mount before the app starts. The public
coming-soon page is unchanged.

On the full homepage only, the reel begins at the top of the viewport behind a
transparent header. The controls follow the visible bottom edge of the reel.

Use the clean 74-second, 3840x2160, 24 fps Study14 Reflections render, not
`hero_sizzle_reel.mov` (a desktop recording with viewer controls). The master was
exported directly from the LED wall viewer's scene canvas, with plate reflections
enabled. Its render manifest is alongside the master in `Study14-Reflections`.
Create the H.264 web derivative without cropping or changing frame timing:

```bash
mkdir -p web/public/media/site
MASTER="/Volumes/Extreme SSD/PlateLab Exports/Study14-Reflections/PlateLab_Mustang_Study14_Reflections_4K_ProRes422HQ.mov"
ffmpeg -n -i "$MASTER" -map 0:v:0 -an -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart web/public/media/site/mustang-study14-reflections-4k.mp4
ffmpeg -n -ss 50 -i "$MASTER" -frames:v 1 -vf scale=1920:-1 -q:v 2 -update 1 web/public/media/site/mustang-study14-reflections-poster.jpg
```

### Lab camera tour

**View tour**, beside the camera presets in both Lab builds, starts a repeating
72-second sequence modelled on the homepage showreel: twelve six-second shots
that ride within about a metre of the body at belt-line height (front fender,
profile track, rear deck, in through the driver's window, across the hood,
three-quarter and tail arcs), with four cuts into the cabin for the
over-shoulder and passenger/driver dialogue angles. Exterior cameras keep the
same distance off the sheet metal on larger vehicles; cabin cameras come from
each vehicle's own `cabinViews` in `viewer/src/main.js`. The sequence is
defined in `viewer/src/view-tour.js`; the original hero is a prerecorded
render, not a live camera track.

### Lab 360 road scene

On plate pages Lab 360 loads the viewer with `scene=road`. The plate is then
drawn as the road it was shot on rather than on an LED wall: rows below the
horizon land on a ground plane under the car, the rest on a dome, both
projected from the capture point 1.45 m above the road
(`viewer/src/road-ground.js`). The car model stands at the capture point, so it
stays in the capture vehicle's lane from every camera angle. The stitch has no
pixels for the few metres of road under the rig; that patch is continued from
the road ahead and behind, and the true lower edge is read from the decoded
frame because catalog `coverageBottom` can lag a re-stitch. `/stage` (LED
volume) does not pass `scene=road` and keeps the volume walls and floor.

The toggle defaults off and preserves the current play/pause state. Tour time
advances only with playable footage; pauses, buffering, seeking, hidden views,
and vehicle loading suspend it. Short clips can loop while the tour continues.
Choosing a camera, dragging/zooming the canvas, or adjusting the camera rig stops
the tour. Reduced-motion users get stationary shots with cuts instead of camera
moves. Rebuild both `stage` and `imported-stage` after viewer changes.

### Studio visitor controls

Open `/admin/studio-controls` (or `/admin`) and sign in with `ADMIN_PASSWORD`.
Each right-side flyout control can be shown or hidden individually, by group,
or with Show all / Hide all. Buying essentials restores the curated visitor
selection. Save changes publishes the settings; Discard restores the last
saved selection. Hidden fields and empty groups take no layout space. With
everything hidden, the flyout and its toggle disappear. Playback, camera-view
buttons, selection and rendering values are not changed by this visibility policy.

Both `/stage/` and `/imported-stage/` fetch the same no-store
`/api/studio-controls` policy on load and on returning to the viewer. The initial
policy is Buying essentials. Failed or invalid policy requests hide the flyout
instead of revealing technical controls. These are presentation settings, not
an authorization boundary for rendering features.

Settings are atomically saved to `web/public/media/site/studio-controls.json`
(relative to the web runtime), on the existing persistent staging media mount.
They survive application deployments and are intentionally not committed.
`STUDIO_CONFIG_PATH` can override the absolute file location; every app replica
must share that durable file. Saves use last-write-wins semantics. The file
contains public visibility booleans only. Admin pages and save actions both
require the existing signed admin session; visitors can only read the policy.

Rebuild both static viewers after changes to `viewer/` or the shared registry:

```bash
npm run build --prefix viewer
npm run build:imported --prefix viewer
```

## Ingest pipeline

Run the read-only check before spending stitch time or changing the catalog:

```bash
npm run ingest:preflight -- /path/to/one/drop
npm run ingest:preflight:all -- /path/to/folder/of/drops
```

The check verifies the camera set, media dimensions/rates/durations, 2:1 master
geometry, rig calibration, telemetry, and AI configuration. It reports every
drop as `READY` or `BLOCKED` and returns a non-zero exit code if any batch item
is blocked. The root `.env` is loaded automatically.

`npm run ingest -w pipeline -- <drop-dir>` then runs one ready drop through:

1. **discover** — stitched master (optional) + 9 camera files (`cam_X.mov` or
   RED first-letter convention) + `telemetry.json` + `meta.json`
2. **master** — verify a supplied 2:1 full sphere, or run all nine cameras
   through `stitchlab stitch9`; seam/phase/regression QC is a publication gate
3. **probe** (ffprobe) → **sku** (collision-checked) → **checksum** (sha256)
4. **telemetry** — F9R GPS/IMU → route, speed stats, OpenStreetMap endpoint
   names, and a street-map route preview
5. **label** — representative full-sphere frames → structured OpenAI vision
   enrichment for objects, architecture, infrastructure, and named locations
6. **describe** — OpenAI-generated title/description; capture prefixes are
   removed. Production ingest fails closed if `OPENAI_API_KEY` is unavailable
7. **renditions** — watermarked full-sphere previews, Studio preview, nine
   camera tiles, and poster; an unstitched camera grid is never published
8. **upload** — local (`web/public/media/`), S3 (private vault bucket for
   originals, public bucket for renditions), or Hippius S3-compatible storage
9. **publish** — schema-validated Supabase upsert when `CATALOG_BACKEND=supabase`;
   otherwise an atomic write to the local JSON compatibility catalog

The website uses Supabase even when the CLI's JSON compatibility backend is
selected. For a connected ingest environment, configure `CATALOG_BACKEND`,
`SUPABASE_URL` and a server-only service-role key as described in the
[catalog cutover runbook](docs/runbooks/catalog-supabase-cutover.md). Do not run
demo ingestion against shared staging just to set up a local preview.

Mercy01 drops may use the bundled `mercy01-v1` calibration. Any other rig must
include a `.pts` file, set `calibrationProfile` in `meta.json`, or provide
`PLATELAB_CALIBRATION_PATH`; this prevents legacy clips from silently using the
wrong lens/camera geometry. A supplied 2:1 master without stitchlab metrics is
accepted only when `meta.trustedStitchedMaster` is explicitly `true` after
operator review; otherwise nine available cameras are rebuilt and QC-gated.

Every stage appends to `sample-data/audit.jsonl` (chain of custody).
Originals never reach a web-served path; previews are burned with SKU +
`NOT FOR PRODUCTION`. Screening-room access to masters uses HMAC-signed
expiring links (`pipeline/src/sign.ts`, verified by `/api/screener`).

### Hippius upload

The pipeline reads root `.env.local` before uploading. To send MMM output to
Hippius, set:

```bash
HIPPIUS_BUCKET=your-bucket
HIPPIUS_ACCESS_KEY=...
HIPPIUS_SECRET=...
```

With `HIPPIUS_BUCKET` present, upload defaults to `hippius` mode. Optional
overrides: `HIPPIUS_ENDPOINT_URL` (defaults to `https://s3.hippius.com`) and
`HIPPIUS_REGION` (defaults to `decentralized`). The upload stage still shells
out to the AWS CLI.

## Pricing

$8,000 per stitched minute, prorated per second after a 1-minute minimum
(`shared/src/pricing.ts`). Custom volumetric-stage delivery is a quote CTA.

## Deploy

Staging at `https://staging.platelabstudio.com` deploys tested revisions of
`main` as commit-tagged images. The application is Coolify resource
`oql2j5d4q0nvwjc3cgb3ba80` on `tpl`; its Compose configuration lives under
`/data/coolify/applications/oql2j5d4q0nvwjc3cgb3ba80/`. Recent releases use an
explicit image rollout, so merging to `main` alone does not deploy staging.

Build with staging's environment, smoke-test a candidate on a loopback port,
then replace only the staging web image through its existing Compose service.
Preserve the media mount, database configuration and external staging gate.
Keep the previous image and a root-only Compose/environment snapshot under
`/srv/platelab-coolify/deploy-backups/` for rollback. Verify browse, imported
details, media range requests, authentication and the new release's routes.

The public coming-soon site remains a separate deployment, but its source now
lives on `main` too. Production hostnames render the launch page, mailing
list form and public journal, without a Supabase dependency. Localhost and staging render the full
product. The last verified public image was built from the historical
`agent/studio-coming-soon` branch; repository consolidation does not replace that
running image. Both web applications now source `main` with automatic deployment
disabled. Build future releases from a tested `main` commit and deploy explicitly. A staging release does
not update the public deployment.

[The July deployment notes](docs/2026-07-22-deploy-coolify.md) are historical;
their statement that the public app tracks `main` no longer describes the
current deployment.

### Public journal

The studio journal at `/blog` is available alongside the coming-soon homepage.
See [publishing and media delivery](docs/runbooks/public-blog.md).
