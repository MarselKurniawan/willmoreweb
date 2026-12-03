import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageShell } from "@/components/site-shell";
import { SocialLinks } from "@/components/social-links";
import { articles, getArticle } from "@/lib/articles";
import { categories, marketplaces, socials } from "@/lib/site-content";
import { ArticlePublished } from "@/components/article-published";
import { EditorialTicker } from "@/components/page-sections";

export const Route = createFileRoute("/artikel/$slug")({ staticData: { sitemap: true },
  loader: ({ params }) => {
    const article = getArticle(params.slug);
    if (!article) throw notFound();
    return { slug: article.slug };
  },
  head: ({ params }) => {
    const a = getArticle(params.slug);
    if (!a) return { meta: [{ title: "Artikel tidak ditemukan | Willmore" }] };
    const url = `/artikel/${a.slug}`;
    return {
      meta: [
        { title: a.metaTitle },
        { name: "description", content: a.description },
        { name: "keywords", content: `${a.keyword}, Willmore, pintu berkualitas` },
        { property: "og:title", content: a.metaTitle },
        { property: "og:description", content: a.description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: a.metaTitle },
        { name: "twitter:description", content: a.description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: a.title,
            description: a.description,
            inLanguage: "id",
            ...(a.publishedAt ? { datePublished: a.publishedAt } : {}),
            author: { "@type": "Organization", name: "Willmore" },
            publisher: { "@type": "Organization", name: "Willmore", sameAs: socials.map((s) => s.url) },
            mainEntityOfPage: url,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Beranda", item: "/" },
              { "@type": "ListItem", position: 2, name: "Artikel", item: "/artikel" },
              { "@type": "ListItem", position: 3, name: a.title, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: ArticlePage,
  notFoundComponent: () => <PageShell><section className="article-hero"><h1>Artikel tidak ditemukan</h1><Link to="/artikel">Kembali ke daftar artikel</Link></section></PageShell>,
});

function ArticlePage() {
  const { slug } = Route.useLoaderData();
  const a = getArticle(slug);
  if (!a) throw notFound();
  const relevantCategories = categories.filter((category) =>
    a.keyword.toLowerCase().includes(category.name.toLowerCase()) ||
    a.category.toLowerCase().includes(category.name.toLowerCase()) ||
    a.category === "Rekomendasi" || a.category === "Brand Willmore"
  );
  const preferred = (a.relatedSlugs ?? []).map((s) => getArticle(s)).filter((x): x is NonNullable<typeof x> => !!x && x.slug !== a.slug);
  const related = [...preferred, ...articles.filter((x) => x.slug !== a.slug && !preferred.includes(x))];
  return (
    <PageShell>
      <header className="article-hero">
        <figure className="article-hero-media"><img src={a.image} alt="" aria-hidden="true" width={1536} height={1024} /></figure>
        <nav aria-label="Breadcrumb"><Link to="/">Beranda</Link>/<Link to="/artikel">Artikel</Link>/<span>{a.category}</span></nav>
        <div className="article-hero-grid">
          <h1>{a.title}</h1>
          <div className="article-hero-aside"><p>{a.description}</p><div className="article-meta"><ArticlePublished publishedAt={a.publishedAt} /></div></div>
        </div>
      </header>
      <EditorialTicker />
      <figure className="article-cover">
        <img src={a.image} alt={a.imageAlt} width={1536} height={1024} />
        <figcaption>{a.imageAlt}</figcaption>
      </figure>
      <div className="article-layout">
        <aside className="article-toc">
          <h2>Daftar Isi</h2>
          <ol>{a.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.heading}</a></li>)}</ol>
        </aside>
        <article className="article-body">
          {a.intro.map((p, i) => <p key={i}>{p}</p>)}
          {a.sections.map((s) => (
            <section key={s.id}>
              <h2 id={s.id}>{s.heading}</h2>
              {s.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              {s.list && <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
              {s.categorySlugs && s.categorySlugs.length > 0 && (
                <p className="article-section-links">
                  Lihat spesifikasi:{" "}
                  {s.categorySlugs.map((slug, i) => {
                    const c = categories.find((x) => x.slug === slug);
                    if (!c) return null;
                    return <span key={slug}>{i > 0 && ", "}<Link to="/pintu/$slug" params={{ slug }}>{c.name} Willmore</Link></span>;
                  })}
                </p>
              )}
            </section>
          ))}
          <p>
            Lihat pilihan lengkap di <Link to="/produk">halaman produk Willmore</Link>, pelajari <Link to="/layanan">layanan konsultasi hingga after sales</Link>, atau <Link to="/kontak">hubungi tim kami</Link>. Belanja online juga tersedia di{" "}
            {marketplaces.map((m, i) => <span key={m.name}>{i > 0 && " dan "}<a href={m.url} target="_blank" rel="noopener">{m.name}</a></span>)}.
          </p>
          {relevantCategories.length > 0 && <section>
            <h2>Spesifikasi material terkait</h2>
            <ul>{relevantCategories.map((category) => <li key={category.slug}><Link to="/pintu/$slug" params={{ slug: category.slug }}>Spesifikasi, penggunaan, dan FAQ {category.name} Willmore</Link></li>)}</ul>
          </section>}
          <div className="article-follow">
            <h2>Ikuti Willmore</h2>
            <p>Dapatkan inspirasi pintu, info produk, dan tips perawatan di media sosial resmi kami.</p>
            <SocialLinks />
          </div>
          <div className="article-related">
            <h2>Artikel Terkait</h2>
            <ul>{related.map((r) => <li key={r.slug}><Link to="/artikel/$slug" params={{ slug: r.slug }}>{r.title}</Link></li>)}</ul>
          </div>
        </article>
      </div>
    </PageShell>
  );
}
