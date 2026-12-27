"use client";

import { useState, useTransition } from "react";
import { fulfillmentLabels, paymentLabels, type OrderStatus } from "@/lib/admin/orders";
import { saveOrderStatus } from "./actions";
import styles from "./orders.module.css";

export function StatusForm({ order }: { order: OrderStatus & { id: string } }) {
  const [fulfillment, setFulfillment] = useState<string>(order.fulfillment_status);
  const [payment, setPayment] = useState<string>(order.payment_status);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const changed = fulfillment !== order.fulfillment_status || payment !== order.payment_status;

  return <form className={styles.editor} onChange={() => { setMessage(""); setError(""); }}
    onSubmit={event => {
      event.preventDefault();
      if (!changed || busy) return;
      start(async () => {
        const result = await saveOrderStatus({
          id: order.id, status_version: order.status_version,
          fulfillment_status: fulfillment, payment_status: payment,
        });
        if (result.error) setError(result.error);
        else setMessage(fulfillment === "delivered" && payment === "paid"
          ? "Saved. This order is now in Completed." : "Saved. This order is in Pending.");
      });
    }}>
    <label>Order status
      <select disabled={busy} value={fulfillment} onChange={e => setFulfillment(e.target.value)}>
        {Object.entries(fulfillmentLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select>
    </label>
    <label>Payment
      <select disabled={busy} value={payment} onChange={e => setPayment(e.target.value)}>
        {Object.entries(paymentLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select>
    </label>
    <button disabled={!changed || busy} type="submit">{busy ? "Saving…" : "Save status"}</button>
    <p className={styles.note} role="status">
      {error || message || "Internal tracking only. Saving won’t charge the client or send an email."}
    </p>
  </form>;
}
