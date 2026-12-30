import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import YoutubeLite from "../../../components/YoutubeLite";
import { formatPostDate, getPost, posts } from "../../../lib/blog";
import { AFFILIATE_DISCLOSURE, AFFILIATE_REL, isAffiliateHref } from "../../../lib/affiliate";
import { pageMeta, SITE, SITE_NAME } from "../../../lib/site";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const meta = pageMeta({
    title: post.seoTitle || post.title,
    description: post.description,
    path: `/blog/${post.slug}/`,
  });
  const images = post.image ? [{ url: post.image, width: 1200, height: 630, alt: post.imageAlt || post.title }] : undefined;
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: post.published,
      modifiedTime: post.updated,
      images,
    },
    twitter: {
      ...meta.twitter,
      card: post.image ? "summary_large_image" : meta.twitter.card,
      images: images?.map((image) => image.url),
    },
  };
}

function slugId(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function RichText({ text }) {
  const parts = [];
  const pattern = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;
  let last = 0;
  let match;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const href = match[1];
    const label = match[2];
    const affiliate = isAffiliateHref(href);
    parts.push(
      href.startsWith("http") ? (
        <a
          key={key}
          href={href}
          rel={affiliate ? AFFILIATE_REL : "noopener noreferrer"}
          target={affiliate ? "_blank" : undefined}
        >
          {label}
        </a>
      ) : (
        <Link key={key} href={href}>{label}</Link>
      ),
    );
    key += 1;
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default async function BlogPost({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const path = `/blog/${post.slug}/`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: post.published,
        dateModified: post.updated,
        mainEntityOfPage: `${SITE}${path}`,
        url: `${SITE}${path}`,
        image: `${SITE}${post.image || "/icon-512.png"}`,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE },
        publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE}/icon-512.png` } },
      },
      {
        "@type": "Article",
        headline: post.title,
        description: post.description,
        datePublished: post.published,
        dateModified: post.updated,
        image: `${SITE}${post.image || "/icon-512.png"}`,
        mainEntityOfPage: `${SITE}${path}`,
        url: `${SITE}${path}`,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE },
        publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE}/icon-512.png` } },
      },
      {
        "@type": "FAQPage",
        mainEntity: post.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <article className="section">
      <div className="wrap prose post">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/blog/", label: "Blog" },
            { href: path, label: post.title },
          ]}
        />
        <p className="kicker">{post.kicker}</p>
        <h1>{post.title}</h1>
        <p className="post-meta">
          Published {formatPostDate(post.published)}
          {post.updated !== post.published ? ` · Updated ${formatPostDate(post.updated)}` : ""} · {post.readMinutes} min read
        </p>
        {post.affiliate ? (
          <p className="affiliate-disclosure">
            {AFFILIATE_DISCLOSURE}{" "}
            <Link href="/affiliate-disclosure/">Affiliate disclosure</Link>
          </p>
        ) : null}
        <p className="post-answer"><RichText text={post.answer} /></p>
        {post.intro.map((paragraph) => (
          <p key={paragraph}><RichText text={paragraph} /></p>
        ))}
        <nav className="toc" aria-label="In this article">
          <p className="toc-title">In this article</p>
          <ol>
            {post.sections.map((section) => (
              <li key={section.h}><a href={`#${slugId(section.h)}`}>{section.h}</a></li>
            ))}
            <li><a href="#faq">Frequently asked questions</a></li>
          </ol>
        </nav>
        <AdSlot />
        {post.sections.map((section, index) => (
          <section key={section.h} id={slugId(section.h)}>
            <h2>{section.h}</h2>
            {section.p?.map((paragraph) => (
              <p key={paragraph}><RichText text={paragraph} /></p>
            ))}
            {section.video && post.video ? (
              <figure className="video-block">
                <YoutubeLite id={post.video.id} title={post.video.title} />
                <figcaption>
                  Video:{" "}
                  <a href={post.video.watchUrl} rel="noopener noreferrer">{post.video.title}</a>
                  {" "}by{" "}
                  <a href={post.video.channelUrl} rel="noopener noreferrer">{post.video.channel}</a>.
                </figcaption>
              </figure>
            ) : null}
            {section.list ? (
              section.ordered ? (
                <ol>
                  {section.list.map((item) => (
                    <li key={item}><RichText text={item} /></li>
                  ))}
                </ol>
              ) : (
                <ul>
                  {section.list.map((item) => (
                    <li key={item}><RichText text={item} /></li>
                  ))}
                </ul>
              )
            ) : null}
            {section.table ? (
              <div className="table-wrap">
                <table className="data-table">
                  <caption>{section.table.caption}</caption>
                  <thead>
                    <tr>{section.table.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row[0]}>{row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {section.after?.map((paragraph) => (
              <p key={paragraph}><RichText text={paragraph} /></p>
            ))}
            {section.products ? (
              <div className="product-grid">
                {section.products.map((product) => (
                  <article key={product.name} className="product-card">
                    <h3>{product.name}</h3>
                    <p>{product.why}</p>
                    <ul>
                      {product.lookFor.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <a className="button" href={product.href} rel={AFFILIATE_REL} target="_blank">
                      Check price on Amazon
                    </a>
                  </article>
                ))}
              </div>
            ) : null}
            {section.cta ? (
              <aside className="post-cta">
                <strong>{section.cta.title}</strong>
                <span>{section.cta.text}</span>
                <Link href={section.cta.href} className="button">{section.cta.label}</Link>
              </aside>
            ) : null}
            {index === 5 && !section.cta ? (
              <aside className="post-cta">
                <strong>Need air now?</strong>
                <span>Find a free tire pump near you, with every place on one map.</span>
                <Link href="/map/" className="button">Open the free air map</Link>
              </aside>
            ) : null}
            {index === 8 && !section.products ? <AdSlot /> : null}
          </section>
        ))}
        <section id="faq">
          <h2>Frequently asked questions</h2>
          {post.faqs.map((item) => (
            <div key={item.q} className="faq">
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          ))}
        </section>
        <h2>Sources</h2>
        <ul className="source-list">
          {post.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noopener noreferrer">{source.label}</a>
            </li>
          ))}
        </ul>
        <h2>Keep reading</h2>
        <ul className="link-list">
          {post.related.map((item) => (
            <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
          ))}
          <li><Link href="/blog/">All blog posts</Link></li>
        </ul>
        <JsonLd data={schema} />
      </div>
    </article>
  );
}
