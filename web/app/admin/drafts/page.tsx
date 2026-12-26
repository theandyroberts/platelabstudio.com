import { AdminNav } from "@/components/admin/AdminNav";
import { getCatalog } from "@/lib/catalog";
import { requireAdmin } from "@/lib/admin/session";
import { siteTitle } from "@/lib/siteTitle";
import { publicMediaUrl } from "@/lib/publicMediaUrl";
import { DraftActions } from "@/components/admin/DraftActions";

export const dynamic = "force-dynamic";
export const metadata = { title: siteTitle("Drafts — TPL Admin") };

export default async function DraftsPage() {
  await requireAdmin();
  const drafts = (await getCatalog({ includeDrafts: true })).plates.filter(
    (p) => p.status === "draft",
  );
  return (
    <main className="wrap" style={{ paddingTop: 48 }}>
      <AdminNav current="drafts" />
      <div className="section-head">
        <h2>Draft plates ({drafts.length})</h2>
      </div>
      {drafts.length === 0 && <div className="empty-state"><p className="mono">Nothing pending</p></div>}
      <div className="plate-grid">
        {drafts.map((p) => (
          <div key={p.sku} style={{ border: "1px solid var(--hairline)", padding: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={publicMediaUrl(p.renditions.poster)} alt={p.title} style={{ width: "100%" }} />
            <p className="mono" style={{ margin: "10px 0 4px" }}>{p.sku} · {p.mmm?.stockClipId}</p>
            <h3>{p.title}</h3>
            <p className="dim" style={{ fontSize: 14, margin: "6px 0 12px" }}>{p.description}</p>
            <DraftActions sku={p.sku} />
          </div>
        ))}
      </div>
    </main>
  );
}
