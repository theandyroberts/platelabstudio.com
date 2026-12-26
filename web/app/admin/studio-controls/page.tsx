import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/session";
import { readStudioConfig } from "@/lib/admin/studioConfig";
import { StudioControlSettings } from "@/components/admin/StudioControlSettings";
import { siteTitle } from "@/lib/siteTitle";

export const dynamic = "force-dynamic";
export const metadata = { title: siteTitle("360 Studio controls - TPL Admin") };

export default async function StudioControlsPage() {
  await requireAdmin();
  return <main className="wrap" style={{ paddingTop: 40 }}>
      <AdminNav current="studio-controls" />
    <StudioControlSettings initial={readStudioConfig()} />
  </main>;
}
