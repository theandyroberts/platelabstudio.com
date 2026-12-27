"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/session";
import { statusUpdate } from "@/lib/admin/orders";
import { createAdminClient } from "@/lib/supabase/admin";

export async function saveOrderStatus(input: unknown) {
  const actor = await requireAdmin();
  const parsed = statusUpdate.safeParse(input);
  if (!parsed.success) return { error: "Choose a valid order and payment status." };
  const { id, fulfillment_status, payment_status, status_version } = parsed.data;
  try {
    const { data, error } = await createAdminClient().rpc("update_plate_order_status", {
      target_order: id, expected_version: status_version,
      fulfillment: fulfillment_status, payment: payment_status, actor,
    });
    if (error) throw error;
    if (!data) return { error: "This order has changed. Reload the page to review the latest status before saving." };
  } catch {
    return { error: "Could not save the status. Please try again." };
  }
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { error: null };
}
