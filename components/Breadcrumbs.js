import Link from "next/link";
import JsonLd from "./JsonLd";
import { SITE } from "../lib/site";

export default function Breadcrumbs({ items }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${SITE}${item.href}`,
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          {items.map((item, index) => {
            const last = index === items.length - 1;
            return (
              <li key={item.href}>
                {last ? <span aria-current="page">{item.label}</span> : <Link href={item.href}>{item.label}</Link>}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
