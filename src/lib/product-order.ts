export type CartSelection = {
  productId: string;
  productName: string;
  finish: string;
};

export type CartItem = CartSelection & { quantity: number };

export type OrderFormData = {
  name: string;
  whatsapp: string;
  location: string;
  notes: string;
};

export function addCartSelection(items: readonly CartItem[], selection: CartSelection): CartItem[] {
  const existing = items.find((item) => item.productId === selection.productId && item.finish === selection.finish);

  if (!existing) return [...items, { ...selection, quantity: 1 }];

  return items.map((item) =>
    item.productId === selection.productId && item.finish === selection.finish
      ? { ...item, quantity: item.quantity + 1 }
      : item,
  );
}

export function changeCartQuantity(
  items: readonly CartItem[],
  productId: string,
  finish: string,
  change: number,
): CartItem[] {
  return items
    .map((item) =>
      item.productId === productId && item.finish === finish
        ? { ...item, quantity: item.quantity + change }
        : item,
    )
    .filter((item) => item.quantity > 0);
}

export function getCartItemCount(items: readonly CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function isValidOrderForm(form: OrderFormData): boolean {
  const phoneDigits = form.whatsapp.replace(/\D/g, "");
  return form.name.trim().length > 0 && phoneDigits.length >= 8 && phoneDigits.length <= 15 && form.location.trim().length > 0;
}

export function createWhatsAppOrderUrl(
  salesNumber: string,
  form: OrderFormData,
  items: readonly CartItem[],
): string {
  const phoneDigits = salesNumber.replace(/\D/g, "");
  if (phoneDigits.length < 8 || phoneDigits.length > 15 || !isValidOrderForm(form) || items.length === 0) {
    throw new Error("Lengkapi data pemesan dan isi keranjang sebelum membuat draf WhatsApp.");
  }

  const productLines = items
    .map((item, index) => `${index + 1}. ${item.productName}\n   Finishing pilihan: ${item.finish} (preferensi)\n   Jumlah: ${item.quantity}`)
    .join("\n\n");
  const message = [
    "Halo Willmore, saya ingin meminta informasi dan melakukan pemesanan:",
    "",
    productLines,
    "",
    `Nama: ${form.name.trim()}`,
    `Nomor WhatsApp: ${form.whatsapp.trim()}`,
    `Kota/alamat: ${form.location.trim()}`,
    `Catatan: ${form.notes.trim() || "-"}`,
    "",
    "Mohon konfirmasi harga dan ketersediaan finishing pilihan saya. Terima kasih.",
  ].join("\n");

  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}