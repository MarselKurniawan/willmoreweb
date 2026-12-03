import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { faqs, marketplaces } from "@/lib/site-content";
import { heroImage } from "@/lib/site-content";

const tickerItems = ["Pintu berkualitas sejak 2002", "Konsultasi", "Instalasi", "After sales"];

export function EditorialTicker() {
  return (
    <div className="editorial-ticker" aria-hidden="true">
      <span className="sr-only">Pintu berkualitas sejak 2002. Konsultasi, instalasi, dan after sales.</span>
      <div className="editorial-ticker-track">
        {[0, 1].map((copy) => (
          <div className="editorial-ticker-group" key={copy}>
            {tickerItems.map((item) => <span key={item}>{item}<b>■</b></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageIntro({ eyebrow, title, text, action = true }: { eyebrow: string; title: string; text: string; action?: boolean }) {
  return (
    <section className="page-intro">
      <img className="page-intro-image" src={heroImage} alt="" aria-hidden="true" />
      <p className="eyebrow">{eyebrow}</p>
      <div className="page-intro-grid">
        <div className="page-intro-heading">
          <h1>{title}</h1>
          {action && <Link to="/janji-temu" className="editorial-cta">Atur janji temu <ArrowUpRight size={18} aria-hidden="true" /></Link>}
        </div>
        <p>{text}</p>
      </div>
      <EditorialTicker />
    </section>
  );
}

export function SectionHeading({ number, label, title }: { number: string; label: string; title: string }) {
  return <div className="section-heading"><div><span>{number}</span><span>{label}</span></div><h2>{title}</h2></div>;
}

export function MarketplaceBanner() {
  return <section className="marketplace-banner">
    <div className="marketplace-copy"><p className="eyebrow">Belanja Online</p><h2>Temukan produk Willmore di marketplace resmi.</h2></div>
    <div className="marketplace-links">
      {marketplaces.map((marketplace) => <a key={marketplace.name} href={marketplace.url} target="_blank" rel="noreferrer" className={`marketplace-link ${marketplace.className}`} aria-label={`Belanja Willmore di ${marketplace.name}`}><ShoppingBag size={20} /><span>{marketplace.name}</span><ArrowUpRight size={20} /></a>)}
    </div>
  </section>;
}

export function FaqSection({ number = "03" }: { number?: string }) {
  return <section className="section-pad faq-section">
    <SectionHeading number={number} label="Pertanyaan Umum" title="Hal penting sebelum memilih pintu." />
    <div className="faq-list">{faqs.map(([question, answer], index) => <details key={question}><summary><span>{String(index + 1).padStart(2, "0")}</span>{question}<b>+</b></summary><p>{answer}</p></details>)}</div>
  </section>;
}
