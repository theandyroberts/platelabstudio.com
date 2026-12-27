import { test } from "node:test";
import assert from "node:assert/strict";
import { fulfillmentLabels, paymentLabels, orderHref, orderListParams, statusUpdate } from "../lib/admin/orders";

const base = { id:"f8e31512-2d76-420f-bcaa-39c12f891210", status_version:1, fulfillment_status:"new", payment_status:"unpaid" };

test("admins can record either payment status at every fulfillment step", () => {
  assert.deepEqual(Object.values(fulfillmentLabels), ["New","In Progress","Stitched","Delivered"]);
  assert.deepEqual(Object.values(paymentLabels), ["Unpaid","Paid"]);
  for (const fulfillment_status of Object.keys(fulfillmentLabels)) {
    for (const payment_status of Object.keys(paymentLabels)) {
      assert.ok(statusUpdate.safeParse({ ...base, fulfillment_status, payment_status }).success);
    }
  }
});

test("status action rejects invalid states, malformed IDs, missing versions and edits to checkout fields", () => {
  for (const change of [{payment_status:"pending"}, {fulfillment_status:"submitted"}, {id:"bad"},
    {status_version:0}, {status_version:undefined}, {details:{}}, {user_id:base.id}]) {
    assert.equal(statusUpdate.safeParse({...base, ...change}).success, false);
  }
});

test("orders default to pending and preserve list position on detail links", () => {
  assert.deepEqual(orderListParams({}), {view:"pending",page:1});
  assert.deepEqual(orderListParams({view:"invalid",page:"-1"}), {view:"pending",page:1});
  assert.equal(orderHref("pending"), "/admin/orders");
  assert.equal(orderHref("all",2,base.id), `/admin/orders/${base.id}?view=all&page=2`);
  assert.equal(orderHref("completed",2), "/admin/orders?view=completed&page=2");
});
