import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { guides } from "../../lib/guides";
import { affiliatePosts } from "../../lib/blog-affiliate";
import { pageMeta } from "../../lib/site";

const description =
  "Practical guides: California and Connecticut free-air laws, how to use a tire pump, the correct pressure, and why some machines charge.";

export const metadata = pageMeta({
  title: "Free Tire Air Guides",
  description,
  path: "/guides/",
});

export default function GuidesPage() {
  return (
    <section className="section">
      <div className="wrap">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/guides/", label: "Guides" }]} />
        <h1>Guides for free tire air</h1>
        <p className="lede">
          Short references with the statute, the NHTSA placard rule, and what to do when a machine asks for money.
          Each page cites the source it relies on.
        </p>
        <div className="guide-grid">
          {guides.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}/`} className="guide-card">
              <strong>{guide.title}</strong>
              <span>{guide.description}</span>
            </Link>
          ))}
          <Link href="/tools/tire-pressure-temperature-calculator/" className="guide-card">
            <strong>Tire pressure temperature calculator</strong>
            <span>Work out how much your PSI changes when it gets colder or warmer, and what to fill to now.</span>
          </Link>
        </div>
        <section className="related-block">
          <h2>Buying guides</h2>
          <p>
            These articles cover tools that help before or after a free-air stop. Some links are affiliate links. See the{" "}
            <Link href="/affiliate-disclosure/">affiliate disclosure</Link>.
          </p>
          <div className="guide-grid">
            {affiliatePosts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}/`} className="guide-card">
                <strong>{post.title}</strong>
                <span>{post.description}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
