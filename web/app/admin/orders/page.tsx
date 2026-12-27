import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/session";
import { fulfillmentLabels, paymentLabels, views, orderListParams, orderHref, orderDate } from "@/lib/admin/orders";
import type { CheckoutDetails } from "@/lib/checkout/schema";
import { siteTitle } from "@/lib/siteTitle";
import { createAdminClient } from "@/lib/supabase/admin";
import styles from "./orders.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: siteTitle("Orders — TPL Admin") };
const pageSize = 30;

export default async function OrdersPage({ searchParams }: {
  searchParams: Promise<{ view?: string; page?: string }>;
}) {
  await requireAdmin();
  const { view, page } = orderListParams(await searchParams);
  const start = (page - 1) * pageSize;
  let query = createAdminClient().from("plate_orders")
    .select("id, reference, created_at, details, fulfillment_status, payment_status", { count: "exact" });
  if (view === "pending") query = query.or("fulfillment_status.neq.delivered,payment_status.neq.paid");
  if (view === "completed") query = query.eq("fulfillment_status", "delivered").eq("payment_status", "paid");
  const { data, count, error } = await query.order("created_at", { ascending: false })
    .order("id", { ascending: false }).range(start, start + pageSize - 1);

  return <main className={`wrap ${styles.root}`}>
    <AdminNav current="orders" />
    <div className={styles.heading}>
      <h1>Orders</h1>
      <nav className={styles.tabs} aria-label="Filter orders">
        {(Object.keys(views) as (keyof typeof views)[]).map(key =>
          <Link key={key} href={orderHref(key)} aria-current={view === key ? "page" : undefined}>
            {views[key]}{view === key && count !== null && <span>{count}</span>}
          </Link>)}
      </nav>
    </div>
    {view === "pending" && <p className={styles.help}>Orders stay here until both delivery and payment are complete.</p>}
    {error ? <p role="alert" className={styles.empty}>Orders could not be loaded. <Link href={orderHref(view)}>Retry</Link></p>
      : !data?.length ? <p className={styles.empty}>{view === "pending" ? "No pending orders." : view === "completed" ? "No completed orders yet." : "No orders yet."}</p>
      : <table className={styles.table}>
        <thead><tr>
          <th>Order #</th><th>Client</th><th>Order status</th><th>Payment</th><th>Requested delivery</th>
        </tr></thead>
        <tbody>{data.map(order => {
          const { contact, delivery } = order.details as unknown as CheckoutDetails;
          return <tr key={order.id}>
            <td><Link className={styles.number} href={orderHref(view, page, order.id)} prefetch={false}>
              {order.reference}</Link><small>{orderDate(order.created_at)}</small></td>
            <td><strong>{contact.company}</strong><small>{contact.name}</small><small>{contact.email}</small></td>
            <td><span className={styles.badge} data-status={order.fulfillment_status}>{fulfillmentLabels[order.fulfillment_status]}</span></td>
            <td><span className={styles.badge} data-status={order.payment_status}>{paymentLabels[order.payment_status]}</span></td>
            <td><span className={styles.mobileLabel}>Requested delivery</span>{orderDate(delivery.neededBy)}
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" stroke="currentColor" strokeWidth="1.6" fill="none"/></svg>
            </td>
          </tr>;
        })}</tbody>
      </table>}
    {(page > 1 || (count ?? 0) > pageSize) && <nav className={styles.pages} aria-label="Order pages">
      {page > 1 && <Link href={orderHref(view, page - 1)}>Previous</Link>}
      <span>Page {page}</span>
      {start + pageSize < (count ?? 0) && <Link href={orderHref(view, page + 1)}>Next</Link>}
    </nav>}
  </main>;
}
