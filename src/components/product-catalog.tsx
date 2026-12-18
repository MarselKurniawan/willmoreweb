import { useState, type FormEvent } from "react";
import { ArrowUpRight, Minus, Plus, ShoppingBag } from "lucide-react";
import { completeSetNote, products, whatsappNumber } from "@/lib/site-content";
import {
  addCartSelection,
  changeCartQuantity,
  createWhatsAppOrderUrl,
  getCartItemCount,
  isValidOrderForm,
  type CartItem,
  type CartSelection,
  type OrderFormData,
} from "@/lib/product-order";

type CatalogProduct = (typeof products)[number];

function ProductCard({ product, onAdd }: { product: CatalogProduct; onAdd: (selection: CartSelection) => void }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedFinish, setSelectedFinish] = useState<string>(product.finishes[0]?.name ?? "");
  const photo = product.gallery[selectedImage] ?? product.gallery[0];

  if (!photo) return null;

  return (
    <article className="catalog-product">
      <div className="catalog-product-gallery">
        <div className="catalog-product-image">
          <img src={photo.src} alt={photo.alt} loading="lazy" width={1200} height={1504} />
          <span className="catalog-product-number">/{product.no}</span>
        </div>
        <div className="catalog-thumbnails" aria-label={`Galeri ${product.name}`}>
          {product.gallery.map((image, index) => (
            <button
              key={image.label}
              type="button"
              className={`catalog-thumbnail${index === selectedImage ? " is-selected" : ""}`}
              aria-label={`Lihat foto ${product.name}: ${image.label}`}
              aria-pressed={index === selectedImage}
              onClick={() => setSelectedImage(index)}
            >
              <img src={image.src} alt="" loading="lazy" width={240} height={180} />
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-product-copy">
        <div className="catalog-product-heading">
          <div>
            <span className="catalog-product-kicker">Willmore / {product.no}</span>
            <h2>{product.name}</h2>
          </div>
          {"badge" in product && <span className="tested-badge">{product.badge}</span>}
        </div>
        <p className="catalog-product-summary">{product.summary}</p>
        <ul className="catalog-product-points">
          {product.points.map((point) => <li key={point}>{point}</li>)}
        </ul>

        <fieldset className="finish-picker">
          <legend>Pilih contoh finishing</legend>
          <div className="finish-options">
            {product.finishes.map((finish) => (
              <button
                key={finish.name}
                type="button"
                className={`finish-option${selectedFinish === finish.name ? " is-selected" : ""}`}
                aria-pressed={selectedFinish === finish.name}
                onClick={() => setSelectedFinish(finish.name)}
              >
                <span className="finish-swatch" style={{ backgroundColor: finish.swatch }} aria-hidden="true" />
                {finish.name}
              </button>
            ))}
          </div>
          <p>Contoh preferensi saja; sales akan mengonfirmasi pilihan dan ketersediaan.</p>
        </fieldset>

        <button
          className="catalog-add-button"
          type="button"
          onClick={() => onAdd({ productId: product.slug, productName: product.name, finish: selectedFinish })}
        >
          <span>Tambah ke keranjang</span><Plus size={18} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export function ProductCatalog() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");
  const itemCount = getCartItemCount(cart);

  const addToCart = (selection: CartSelection) => {
    setCart((current) => addCartSelection(current, selection));
    setFeedback(`${selection.productName} ditambahkan ke keranjang.`);
  };

  const submitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const order: OrderFormData = {
      name: String(formData.get("name") ?? ""),
      whatsapp: String(formData.get("whatsapp") ?? ""),
      location: String(formData.get("location") ?? ""),
      notes: String(formData.get("notes") ?? ""),
    };

    if (!isValidOrderForm(order)) {
      setFormError("Periksa nama, nomor WhatsApp, dan kota atau alamat Anda.");
      return;
    }

    setFormError("");
    window.open(createWhatsAppOrderUrl(whatsappNumber, order, cart), "_blank", "noopener,noreferrer");
    setFeedback("Draf pesanan siap di WhatsApp. Periksa kembali detailnya, lalu tekan Kirim.");
  };

  return (
    <>
      <section className="complete-set-note">
        <span>Lengkap &amp; Siap Pasang</span>
        <p>{completeSetNote}</p>
      </section>

      <section className="catalog-store" aria-label="Katalog produk Willmore">
        <div className="catalog-intro-row">
          <div>
            <p className="eyebrow">Pilih pintu Anda</p>
            <h2>Temukan model yang pas untuk ruang Anda.</h2>
          </div>
          <p>Jelajahi foto, pilih contoh finishing, lalu masukkan produk yang ingin ditanyakan ke sales.</p>
        </div>
        <div className="catalog-grid">
          {products.map((product) => <ProductCard key={product.slug} product={product} onAdd={addToCart} />)}
        </div>
      </section>

      <section className="catalog-order-section" id="keranjang" aria-labelledby="catalog-order-title">
        <div className="catalog-order-heading">
          <div>
            <p className="eyebrow">Pesanan Anda</p>
            <h2 id="catalog-order-title">Keranjang &amp; formulir pemesanan.</h2>
          </div>
          <span className="catalog-cart-count" aria-live="polite">{itemCount} produk</span>
        </div>

        {cart.length === 0 ? (
          <p className="catalog-cart-empty">Keranjang masih kosong. Pilih finishing contoh dan tambahkan produk yang ingin Anda tanyakan.</p>
        ) : (
          <div className="catalog-order-grid">
            <div className="catalog-cart-items" aria-label="Isi keranjang">
              {cart.map((item) => (
                <div className="catalog-cart-row" key={`${item.productId}-${item.finish}`}>
                  <div className="catalog-cart-item-copy">
                    <h3>{item.productName}</h3>
                    <p>{item.finish} <span>(preferensi)</span></p>
                  </div>
                  <div className="catalog-quantity-control" aria-label={`Jumlah ${item.productName} ${item.finish}`}>
                    <button
                      type="button"
                      aria-label={`Kurangi jumlah ${item.productName} ${item.finish}`}
                      onClick={() => setCart((current) => changeCartQuantity(current, item.productId, item.finish, -1))}
                    ><Minus size={16} aria-hidden="true" /></button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Tambah jumlah ${item.productName} ${item.finish}`}
                      onClick={() => setCart((current) => changeCartQuantity(current, item.productId, item.finish, 1))}
                    ><Plus size={16} aria-hidden="true" /></button>
                  </div>
                </div>
              ))}
              <p className="catalog-no-price">Harga dan ketersediaan finishing akan dikonfirmasi oleh sales.</p>
            </div>

            <form className="catalog-order-form" onSubmit={submitOrder}>
              <div className="catalog-order-form-intro">
                <h3>Lengkapi data untuk lanjut ke WhatsApp</h3>
                <p>Pesanan akan dibuka sebagai draf ke WhatsApp sales Willmore.</p>
              </div>
              <label className="catalog-order-field">
                <span>Nama</span>
                <input name="name" autoComplete="name" placeholder="Nama Anda" required />
              </label>
              <label className="catalog-order-field">
                <span>Nomor WhatsApp</span>
                <input name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+() -]{8,20}" title="Masukkan nomor WhatsApp yang valid" placeholder="Contoh: 0812 3456 7890" required />
              </label>
              <label className="catalog-order-field catalog-order-field-wide">
                <span>Kota atau alamat</span>
                <input name="location" autoComplete="street-address" placeholder="Kota dan alamat pemasangan" required />
              </label>
              <label className="catalog-order-field catalog-order-field-wide">
                <span>Catatan tambahan <small>(opsional)</small></span>
                <textarea name="notes" rows={3} placeholder="Ceritakan kebutuhan atau pertanyaan Anda" />
              </label>
              {formError && <p className="catalog-form-error" role="alert">{formError}</p>}
              <button className="catalog-submit-button" type="submit">
                Lanjut ke WhatsApp <ArrowUpRight size={18} aria-hidden="true" />
              </button>
              <p className="catalog-whatsapp-note" role="status">{feedback || "Anda akan meninjau dan mengirim sendiri draf pesanan dari WhatsApp."}</p>
            </form>
          </div>
        )}
      </section>

      {itemCount > 0 && (
        <button
          type="button"
          className="catalog-floating-cart"
          aria-label={`Buka keranjang, ${itemCount} item`}
          onClick={() => document.getElementById("keranjang")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          <ShoppingBag size={19} aria-hidden="true" />
          <span>Keranjang</span>
          <strong>{itemCount}</strong>
        </button>
      )}
    </>
  );
}