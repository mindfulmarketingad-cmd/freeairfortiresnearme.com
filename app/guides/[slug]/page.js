import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import { getGuide, guides } from "../../../lib/guides";
import { pageMeta } from "../../../lib/site";

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMeta({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}/`,
  });
}

export default async function GuidePage({ params }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const path = `/guides/${guide.slug}/`;
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <article className="section">
      <div className="wrap prose">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/guides/", label: "Guides" },
            { href: path, label: guide.title },
          ]}
        />
        <p className="kicker">{guide.kicker}</p>
        <h1>{guide.title}</h1>
        <p className="lede">{guide.description}</p>
        <AdSlot />
        {guide.body.map((section) => (
          <section key={section.h}>
            <h2>{section.h}</h2>
            {section.p?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.list ? (
              <ol>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : null}
          </section>
        ))}
        <h2>Common questions</h2>
        {guide.faqs.map((item) => (
          <section key={item.q} className="faq">
            <h3>{item.q}</h3>
            <p>{item.a}</p>
          </section>
        ))}
        <h2>Sources</h2>
        <ul className="source-list">
          {guide.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noopener noreferrer">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        <p>
          {guide.slug === "california-free-air-law" ? <><Link href="/states/california/">Free air in California</Link>{" · "}</> : null}
          {guide.slug === "connecticut-free-air-law" ? <><Link href="/states/connecticut/">Free air in Connecticut</Link>{" · "}</> : null}
          <Link href="/states/">Browse states</Link>
          {" · "}
          <Link href="/chains/">Chain policies</Link>
          {" · "}
          <Link href="/guides/">All guides</Link>
        </p>
        <JsonLd data={faq} />
      </div>
    </article>
  );
}
