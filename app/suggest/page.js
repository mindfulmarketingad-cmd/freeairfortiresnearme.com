import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import { pageMeta } from "../../lib/site";

export const metadata = pageMeta({
  title: "Suggest a location",
  description: "Suggestions are collected on the add-a-location page.",
  path: "/suggest/",
  index: false,
});

export default function SuggestPage() {
  return (
    <section className="section">
      <div className="wrap prose">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/suggest/", label: "Suggest a location" }]} />
        <h1>Suggest a location</h1>
        <p>
          Use <Link href="/add-a-location/">Add a location</Link> to send a new place or a correction.
        </p>
      </div>
    </section>
  );
}
