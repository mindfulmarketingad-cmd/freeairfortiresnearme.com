import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import JsonLd from "../../components/JsonLd";
import { formatPostDate, posts } from "../../lib/blog";
import { pageMeta, SITE, SITE_NAME } from "../../lib/site";

const description =
  "Tire pressure, air pumps, and free air explained in plain language. Articles from the Free Air for Tires Near Me directory.";

export const metadata = pageMeta({
  title: "Tire Air and Pressure Blog",
  description,
  path: "/blog/",
});

export default function BlogHub() {
  const sorted = [...posts].sort((a, b) => b.published.localeCompare(a.published));
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/blog/", label: "Blog" }]} />
        <p className="kicker">Blog</p>
        <h1>Tire air, explained</h1>
        <p className="lede">
          Straight answers about tire pressure, air pumps, and where to find free air. Each article answers the
          question first, then explains it in full.
        </p>
        <div className="post-grid">
          {sorted.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}/`} className="post-card">
              <span className="post-meta">{post.kicker} · {formatPostDate(post.published)} · {post.readMinutes} min read</span>
              <strong>{post.title}</strong>
              <span>{post.description}</span>
              <span className="post-more">Read the article</span>
            </Link>
          ))}
        </div>
        <p>
          Looking for something shorter? See the <Link href="/guides/">guides</Link>, or open the{" "}
          <Link href="/map/">free air map</Link>. Buying guides that include affiliate links are listed with the other
          articles. See the <Link href="/affiliate-disclosure/">affiliate disclosure</Link>.
        </p>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Blog",
            name: `${SITE_NAME} Blog`,
            url: `${SITE}/blog/`,
            description,
            blogPost: sorted.map((post) => ({
              "@type": "BlogPosting",
              headline: post.title,
              url: `${SITE}/blog/${post.slug}/`,
              datePublished: post.published,
            })),
          }}
        />
      </div>
    </section>
  );
}
