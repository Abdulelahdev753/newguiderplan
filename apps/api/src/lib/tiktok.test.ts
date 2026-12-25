import assert from "node:assert/strict";
import { test } from "node:test";
import { purchaseEvent, type Purchase } from "./tiktok.ts";

const purchase: Purchase = {
  orderId: "b3a119be-3191-4b8a-b557-445eecd7c8a7",
  paidAt: new Date("2026-12-25T12:00:00.900Z"),
  productId: "london",
  productName: "Guiderplan London Guide",
  amountHalalas: 5999,
  currency: "SAR",
  clickId: "click",
  browserId: null,
  pageUrl: "https://guiderplan.com/ar",
};

test("a purchase carries the guide, the amount and the click", () => {
  const body = purchaseEvent(purchase);
  const [event] = body.data;
  assert.equal(event?.event, "Purchase");
  assert.equal(event?.event_time, 1798200000);
  assert.equal(event?.event_id, purchase.orderId);
  assert.deepEqual(event?.user, { ttclid: "click" });
  assert.equal(event?.properties.value, 59.99);
  assert.equal(event?.properties.contents[0]?.content_id, "london");
  assert.equal("test_event_code" in body, false);
});

test("the test code is sent only when there is one", () => {
  assert.equal(purchaseEvent(purchase, "TEST1").test_event_code, "TEST1");
});
