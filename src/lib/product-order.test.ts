import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addCartSelection,
  changeCartQuantity,
  createWhatsAppOrderUrl,
  getCartItemCount,
  isValidOrderForm,
  type CartItem,
  type OrderFormData,
} from "./product-order.ts";

const baja = { productId: "baja", productName: "Pintu Baja", finish: "Hitam" };
const customer: OrderFormData = {
  name: "Dina",
  whatsapp: "+62 812-3456-7890",
  location: "Bandung",
  notes: "Untuk pintu utama",
};

test("cart combines identical product and finishing selections", () => {
  const cart = addCartSelection(addCartSelection([], baja), baja);

  assert.equal(cart.length, 1);
  assert.equal(cart[0]?.quantity, 2);
  assert.equal(getCartItemCount(cart), 2);
});

test("cart keeps different finishes separate and removes an item at zero", () => {
  const cart = addCartSelection([ { ...baja, quantity: 1 } ], { ...baja, finish: "Walnut" });
  const reduced = changeCartQuantity(cart, "baja", "Hitam", -1);

  assert.equal(cart.length, 2);
  assert.equal(reduced.length, 1);
  assert.equal(reduced[0]?.finish, "Walnut");
});

test("order requires a name, valid WhatsApp number, and city or address", () => {
  assert.equal(isValidOrderForm(customer), true);
  assert.equal(isValidOrderForm({ ...customer, name: "  " }), false);
  assert.equal(isValidOrderForm({ ...customer, whatsapp: "123" }), false);
  assert.equal(isValidOrderForm({ ...customer, location: " " }), false);
});

test("WhatsApp draft includes cart and customer details without inventing a price", () => {
  const items: CartItem[] = [{ ...baja, quantity: 2 }];
  const url = new URL(createWhatsAppOrderUrl("6281227281454", customer, items));
  const message = url.searchParams.get("text") ?? "";

  assert.equal(url.pathname, "/6281227281454");
  assert.match(message, /Pintu Baja/);
  assert.match(message, /Hitam \(preferensi\)/);
  assert.match(message, /Jumlah: 2/);
  assert.match(message, /Dina/);
  assert.match(message, /Bandung/);
  assert.match(message, /konfirmasi harga dan ketersediaan/);
  assert.doesNotMatch(message, /Rp\s?\d/);
});