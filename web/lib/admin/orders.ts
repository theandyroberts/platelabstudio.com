import { z } from "zod";
import type { Database } from "@platelab/shared";

type Order = Database["public"]["Tables"]["plate_orders"]["Row"];
export type OrderStatus = Pick<Order, "fulfillment_status" | "payment_status" | "status_version">;

export const fulfillmentLabels = {
  new: "New", in_progress: "In Progress", stitched: "Stitched", delivered: "Delivered",
} satisfies Record<Order["fulfillment_status"], string>;
export const paymentLabels = { unpaid: "Unpaid", paid: "Paid" } satisfies Record<Order["payment_status"], string>;

export const statusUpdate = z.object({
  id: z.string().uuid(),
  status_version: z.number().int().positive(),
  fulfillment_status: z.enum(["new", "in_progress", "stitched", "delivered"]),
  payment_status: z.enum(["unpaid", "paid"]),
}).strict();

export const views = { pending: "Pending", completed: "Completed", all: "All orders" };
export function orderListParams(input: { view?: string; page?: string }) {
  const view = input.view === "completed" || input.view === "all" ? input.view : "pending";
  const page = Number(input.page);
  return { view, page: Number.isSafeInteger(page) && page > 0 && page <= 1000000 ? page : 1 } as const;
}

export function orderHref(view: keyof typeof views, page = 1, id?: string) {
  const query = new URLSearchParams();
  if (view !== "pending") query.set("view", view);
  if (page !== 1) query.set("page", String(page));
  return `/admin/orders${id ? "/" + id : ""}${query.size ? "?" + query : ""}`;
}

export function orderDate(value?: string) {
  if (!value) return "Not specified";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}
