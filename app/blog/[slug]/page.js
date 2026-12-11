import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import { formatPostDate, getPost, posts } from "../../../lib/blog";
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
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: post.published, modifiedTime: post.updated } };
}

function slugId(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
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
        <p className="post-answer">{post.answer}</p>
        {post.intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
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
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.list ? (
              <ul>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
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
              <p key={paragraph}>{paragraph}</p>
            ))}
            {index === 5 ? (
              <aside className="post-cta">
                <strong>Need air now?</strong>
                <span>Find a free tire pump near you, with every place on one map.</span>
                <Link href="/map/" className="button">Open the free air map</Link>
              </aside>
            ) : null}
            {index === 8 ? <AdSlot /> : null}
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
