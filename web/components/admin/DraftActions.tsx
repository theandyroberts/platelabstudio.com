"use client";

import { useFormStatus } from "react-dom";
import { publishPlateAction, rejectPlateAction } from "@/app/admin/actions";

function Submit({ label, className }: { label: string; className: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending}>{pending ? "Working…" : label}</button>;
}

export function DraftActions({ sku }: { sku: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      <form action={publishPlateAction.bind(null, sku)} onSubmit={event => {
        if (!window.confirm(`Publish ${sku} to the customer catalog?`)) event.preventDefault();
      }}>
        <Submit label="Publish" className="cta mono" />
      </form>
      <form action={rejectPlateAction.bind(null, sku)} style={{ display: "flex", gap: 6 }} onSubmit={event => {
        if (!window.confirm(`Reject ${sku}? This permanently removes the draft from the catalog.`)) event.preventDefault();
      }}>
        <input className="search-input" name="reason" aria-label={`Reason for rejecting ${sku}`} placeholder="Reason" style={{ width: 140 }} />
        <Submit label="Reject" className="filter-chip" />
      </form>
    </div>
  );
}
