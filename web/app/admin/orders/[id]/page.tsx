import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/session";
import { orderDate, orderHref, orderListParams } from "@/lib/admin/orders";
import { rangeLabel, licenseAcceptance } from "@/lib/checkout/format";
import { describeStage, stageItems, UPPER_LABELS, type CheckoutDetails } from "@/lib/checkout/schema";
import type { OrderItem } from "@/lib/order";
import { siteTitle } from "@/lib/siteTitle";
import { createAdminClient } from "@/lib/supabase/admin";
import { StatusForm } from "../StatusForm";
import styles from "../orders.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: siteTitle("Order details — TPL Admin") };

export default async function OrderPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string; page?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { view, page } = orderListParams(await searchParams);
  const back = orderHref(view, page);
  const { data, error } = await createAdminClient().from("plate_orders")
    .select("reference,created_at,details,items,recipient_email,license_version,license_accepted_at,email_status,fulfillment_status,payment_status,status_version")
    .eq("id", id).maybeSingle();
  if (error) return <main className={`wrap ${styles.root}`}><AdminNav current="orders" />
    <p role="alert">Order could not be loaded. <Link className={styles.back} href={back}>Back to orders</Link></p></main>;
  if (!data) notFound();

  const { fulfillment_status, payment_status, status_version } = data;
  const { contact, stages, delivery } = data.details as unknown as CheckoutDetails;
  const items = data.items as unknown as OrderItem[];
  return <main className={`wrap ${styles.root}`}>
    <AdminNav current="orders" />
    <Link href={back} className={styles.back}>Back to orders</Link>
    <div className={styles.heading}><h1>{data.reference}</h1><p>Submitted {orderDate(data.created_at)}</p></div>
    <StatusForm order={{ id, fulfillment_status, payment_status, status_version }} />
    <div className={styles.brief}>
      <section>
        <h2>Client &amp; billing</h2>
        <strong>{contact.company}</strong>
        <p>{contact.name}</p>
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        {contact.phone && <p>{contact.phone}</p>}
        <p className={styles.address}>{[contact.address1, contact.address2, contact.city, contact.region, contact.postalCode, contact.country].filter(Boolean).join(", ")}</p>
        <p>Confirmation email · {data.email_status}</p>
        {data.recipient_email !== contact.email && <p>{data.recipient_email}</p>}
      </section>
      <section><h2>Delivery brief</h2>
        <dl>
          <dt>Requested</dt><dd>{orderDate(delivery.neededBy)}</dd>
          <dt>Intended use</dt><dd>{delivery.purpose}</dd>
          <dt>Format</dt><dd>{delivery.format || "Not specified"}</dd>
          <dt>Color</dt><dd>{delivery.color || "Not specified"}</dd>
          {delivery.notes && <><dt>Notes</dt><dd>{delivery.notes}</dd></>}
        </dl>
      </section>
    </div>
    <section className={styles.stage}>
      <h2>License acceptance</h2>
      <p>{licenseAcceptance(data) ?? "No checkout acceptance recorded for this order."}</p>
    </section>
    <h2>Plates ({items.length})</h2>
    {stages.map((stage, index) => <section key={index} className={styles.stage}>
      <h3>{describeStage(stage)}</h3>
      {stage.mode !== "later" && <p>{stage.mode === "certified" && <>{describeStage({...stage, mode:"dimensions"})} · </>}
        {UPPER_LABELS[stage.upper]} {stage.upperNotes}</p>}
      {stage.notes && <p>{stage.notes}</p>}
      {stageItems(stage, items).map(item => <div className={styles.clip} key={item.id}>
        {item.poster && <img src={item.poster} alt="" loading="lazy" />}
        <div><Link href={`/plate/${item.sku}`}>{item.sku}</Link> · {item.title}
          <p>{item.projectName} / {item.sceneName}</p></div>
        <span>{rangeLabel(item)}</span>
      </div>)}
    </section>)}
  </main>;
}
