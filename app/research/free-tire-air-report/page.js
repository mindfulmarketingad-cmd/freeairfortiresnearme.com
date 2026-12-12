import Link from "next/link";
import AdSlot from "../../../components/AdSlot";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import StatRow from "../../../components/StatRow";
import { AIR_STATUS } from "../../../lib/brands";
import { formatChecked } from "../../../lib/format";
import { pct, REPORT_CSV, REPORT_PATH, REPORT_PUBLISHED, REPORT_UPDATED, reportData } from "../../../lib/report";
import { pageMeta, SITE, SITE_NAME } from "../../../lib/site";

const data = reportData();
const total = data.total.toLocaleString("en-US");
const title = `Is Tire Air Free? What ${total} U.S. Listings Show (2026 Report)`;
const description = `Only about 1 in ${data.oneIn} of ${total} places listed for free tire air documents that the air is free. State-by-state data, 24-hour access, chains, and a free CSV.`;

export const metadata = (() => {
  const meta = pageMeta({ title, description, path: REPORT_PATH });
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: "article", publishedTime: REPORT_PUBLISHED, modifiedTime: REPORT_UPDATED },
  };
})();

const STATUS_ORDER = ["confirmed", "chain", "law", "tire", "unconfirmed"];

function Bar({ value, max, color }) {
  const width = max ? Math.max(1, Math.round((value / max) * 100)) : 0;
  return (
    <span className="report-bar" aria-hidden="true">
      <span style={{ width: `${width}%`, background: color || "var(--navy)" }} />
    </span>
  );
}

export default function ReportPage() {
  const topStates = data.byState.slice(0, 15);
  const maxFree = topStates[0]?.free || 1;
  const topChains = data.chains.slice(0, 12);
  const maxChain = topChains[0]?.count || 1;
    const checked = data.checkedDates.map(formatChecked).join(" and ");
  const citation = `${SITE_NAME}, “Is Tire Air Free? What ${total} U.S. Listings Show,” ${formatChecked(REPORT_PUBLISHED)}, ${SITE}${REPORT_PATH}`;

  const findings = [
    `${data.free.toLocaleString("en-US")} of ${total} places (${pct(data.free, data.total)}) have documented free air: the listing says so, the company publishes a free-air or free pressure-check policy, or the place is in California or Connecticut, where state law requires free air at fuel stations. That is about 1 in ${data.oneIn}.`,
    `Outside California and Connecticut, the figure drops to ${data.outsideFree.toLocaleString("en-US")} of ${data.outside.toLocaleString("en-US")} places (${pct(data.outsideFree, data.outside)}).`,
    `${data.status.unconfirmed?.toLocaleString("en-US") || 0} places (${pct(data.status.unconfirmed || 0, data.total)}) appear in Google Maps’ free-air categories with nothing in writing that says the air is free.`,
    `Outside California and Connecticut, ${data.gasOutsideLawFree.toLocaleString("en-US")} of ${data.gasOutsideLaw.toLocaleString("en-US")} gas stations (${pct(data.gasOutsideLawFree, data.gasOutsideLaw)}) document free air.`,
    `${data.allDay.toLocaleString("en-US")} places list hours of Open 24 hours every day. Only ${data.allDayFree.toLocaleString("en-US")} of them (${pct(data.allDayFree, data.allDay)}) document free air, so a late-night fill is usually a gamble or a paid machine.`,
    `${data.status.tire?.toLocaleString("en-US") || 0} places (${pct(data.status.tire || 0, data.total)}) are tire shops, where staff usually check pressure during store hours.`,
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description,
        datePublished: REPORT_PUBLISHED,
        dateModified: REPORT_UPDATED,
        mainEntityOfPage: `${SITE}${REPORT_PATH}`,
        url: `${SITE}${REPORT_PATH}`,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE },
        publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE}/icon-512.png` } },
      },
      {
        "@type": "Dataset",
        name: "Free tire air listings by U.S. state",
        description: `State-level counts of ${total} places listed for free tire air, with how many document that the air is free, tire shops, and places open 24 hours.`,
        url: `${SITE}${REPORT_PATH}`,
        creator: { "@type": "Organization", name: SITE_NAME, url: SITE },
        dateModified: REPORT_UPDATED,
        spatialCoverage: "United States",
        license: "https://creativecommons.org/licenses/by/4.0/",
        distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE}${REPORT_CSV}` }],
      },
    ],
  };

  return (
    <article className="section">
      <div className="wrap prose report">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/free-air/", label: "Free air" },
            { href: REPORT_PATH, label: "Free tire air report" },
          ]}
        />
        <p className="kicker">Data report</p>
        <h1>{title}</h1>
        <p className="updated-line">Published {formatChecked(REPORT_PUBLISHED)}. Listings checked {checked}.</p>
        <p className="lede">
          Plenty of places show up when you look for free air for your tires, but most of them never say the air is
          free. We sorted every listing in this directory by what, if anything, documents free air.
        </p>
        <StatRow
          items={[
            { label: "Places studied", value: total },
            { label: "Documented free", value: pct(data.free, data.total) },
            { label: "Open 24 hours", value: data.allDay.toLocaleString("en-US") },
            { label: "24h and free", value: data.allDayFree.toLocaleString("en-US") },
          ]}
        />

        <h2>Key findings</h2>
        <ul>
          {findings.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <AdSlot />

        <h2>What documents free air</h2>
        <p>Each place gets one label, using the first rule that applies.</p>
        <ul className="status-breakdown">
          {STATUS_ORDER.map((key) => (
            <li key={key}>
              <span>
                <i style={{ background: AIR_STATUS[key].color }} />
                <strong>{AIR_STATUS[key].label}</strong>
              </span>
              <span>
                {(data.status[key] || 0).toLocaleString("en-US")} ({pct(data.status[key] || 0, data.total)})
              </span>
            </li>
          ))}
        </ul>
        <p>
          The labels are explained on the <Link href="/map/#colors">map key</Link>. Places with documented free air are
          collected on the <Link href="/free-air/">free air page</Link>.
        </p>

        <h2>States with the most documented free air</h2>
        <p>
          California and Connecticut sit at the top because the directory labels public listings there Free by state
          law. See the{" "}
          <Link href="/guides/california-free-air-law/">California</Link> and{" "}
          <Link href="/guides/connecticut-free-air-law/">Connecticut</Link> guides. Among states without a law and with
          at least 20 listings, the highest shares of documented free air are{" "}
          {data.bestOutsideLaw.map((row, index) => (
            <span key={row.slug}>
              {index ? (index === data.bestOutsideLaw.length - 1 ? ", and " : ", ") : ""}
              <Link href={`/states/${row.slug}/`}>{row.name}</Link> ({pct(row.free, row.listings, 0)})
            </span>
          ))}
          .
        </p>
        <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">State</th>
                <th scope="col">Listings</th>
                <th scope="col">Documented free</th>
                <th scope="col">Share</th>
                <th scope="col" className="report-bar-col">
                  <span className="sr-only">Chart</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {topStates.map((row) => (
                <tr key={row.slug}>
                  <th scope="row">
                    <Link href={`/states/${row.slug}/`}>{row.name}</Link>
                  </th>
                  <td>{row.listings.toLocaleString("en-US")}</td>
                  <td>{row.free.toLocaleString("en-US")}</td>
                  <td>{pct(row.free, row.listings, 0)}</td>
                  <td className="report-bar-col">
                    <Bar value={row.free} max={maxFree} color={AIR_STATUS.confirmed.color} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          All {data.states} states and districts are in the <a href={REPORT_CSV}>state-level CSV</a>.
        </p>

        <h2>Free air after dark</h2>
        <p>
          A tire that goes soft at night is when free air matters most, and it is where the gap is widest.{" "}
          {data.allDay.toLocaleString("en-US")} places list Open 24 hours on all seven days. Only{" "}
          {data.allDayFree.toLocaleString("en-US")} of them document free air: {data.allDayFreeListing} through the
          listing or store page, {data.allDayFreeLaw} through the California or Connecticut state-law label, and {data.allDayFreeChain}{" "}
          through a chain policy. The tire chains with published free checks are staffed services that close at night.
        </p>

        <h2>Chains in the data</h2>
        <p>
          A published policy means the company itself says the air or the pressure check is free. Chains without one
          may still have free air at some stores.
        </p>
        <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Chain</th>
                <th scope="col">Listings</th>
                <th scope="col">Published free policy</th>
                <th scope="col" className="report-bar-col">
                  <span className="sr-only">Chart</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {topChains.map((chain) => (
                <tr key={chain.id}>
                  <th scope="row">{chain.name}</th>
                  <td>{chain.count.toLocaleString("en-US")}</td>
                  <td>{chain.policy ? "Yes" : "No"}</td>
                  <td className="report-bar-col">
                    <Bar value={chain.count} max={maxChain} color={chain.policy ? AIR_STATUS.chain.color : "var(--muted)"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <Link href="/chains/">Chain policies and sources</Link>
          {" · "}
          <Link href="/guides/free-tire-pressure-check/">Where to get a free pressure check</Link>
        </p>

        <AdSlot />

        <h2>Methodology</h2>
        <p>
          The data is every place in this directory: {total} businesses in {data.states} states and Washington, D.C.,
          across {data.cities.toLocaleString("en-US")} cities. They come from Google Maps exports of the categories
          “Free Tire Air” and “Free Air For Tires,” pulled {checked}. Permanently closed places were removed and
          duplicates merged.
        </p>
        <p>
          The pulls had record limits, so this is a large sample, not a count of every free air pump in the country.
          State totals partly reflect how deep each pull went. Shares within a state are more meaningful than raw totals
          between states.
        </p>
        <p>
          A place counts as documented free when its own listing or store page says the air is free, when its chain
          publishes a free-air or free pressure-check policy, or when it is a public listing in California or Connecticut.
          Those two states require fuel retailers to offer free air, and the directory applies the state-law label to
          every public listing there, including tire shops, so the label is broader than the legal duty. The figures
          outside those two states avoid that issue. Open 24 hours means the listing’s hours say so for all seven days. Documented does not mean
          working: a hose can be broken on any given day.
        </p>

        <h2>Use this data</h2>
        <p>
          You are welcome to cite or republish these figures with a link to this page. The state table is free to
          download as a <a href={REPORT_CSV}>CSV</a> under CC BY 4.0.
        </p>
        <p className="method-note">{citation}</p>

        <h2>Related</h2>
        <ul className="link-list">
          <li><Link href="/guides/why-some-air-pumps-charge/">Why some tire air pumps charge</Link></li>
          <li><Link href="/guides/free-tire-pressure-check/">Where to get a free tire pressure check</Link></li>
          <li><Link href="/free-air/">Places with documented free air</Link></li>
          <li><Link href="/map/">Free air map</Link></li>
        </ul>
        <JsonLd data={schema} />
      </div>
    </article>
  );
}
