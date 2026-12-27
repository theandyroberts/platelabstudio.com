import Link from "next/link";

const sections = {
  "studio-controls": "Studio controls",
  orders: "Orders",
  handoffs: "Handoffs",
  drafts: "Draft queue",
  stitch: "Stitch review",
};

export function AdminNav({ current }: { current: keyof typeof sections }) {
  return (
    <nav aria-label="Admin navigation" style={{display:"flex", gap:"8px 24px", flexWrap:"wrap", marginBottom:28}}>
      {Object.entries(sections).map(([path, label]) => (
        <Link key={path} href={`/admin/${path}`} aria-current={path === current ? "page" : undefined}
          style={{padding:"8px 0", borderBottom:path === current ? "2px solid var(--orange)" : undefined}}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
