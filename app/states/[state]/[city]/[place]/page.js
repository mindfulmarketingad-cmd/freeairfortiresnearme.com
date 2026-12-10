import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "../../../../../components/AdSlot";
import Breadcrumbs from "../../../../../components/Breadcrumbs";
import JsonLd from "../../../../../components/JsonLd";
import PageHeader from "../../../../../components/PageHeader";
import { AIR_STATUS } from "../../../../../lib/brands";
import { brandList, getCity, placeSchema } from "../../../../../lib/catalog";
import { allPlaceParams, directoryYear, getPlace, hasZipPage, placePath, regionForCode } from "../../../../../lib/directory";
import { directionsUrl, hoursSummary, kindLabel, telHref } from "../../../../../lib/format";
import { pageMeta, SITE, SOURCE_LABEL } from "../../../../../lib/site";

const CHAIN_PAGES = new Set(brandList().map((brand) => brand.id));

export function generateStaticParams() {
  return allPlaceParams();
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { state, city, place } = await params;
  const loc = getPlace(state, city, place);
  if (!loc) return {};
  const title = `Free Air For Tires at ${loc.name}, ${loc.city} ${directoryYear()} Updated`;
  const status = AIR_STATUS[loc.airStatus];
  return pageMeta({
    title,
    description: `${title}. ${loc.address ? `${loc.address}, ` : ""}${loc.city}, ${loc.stateCode}. ${status ? status.label : "Listed in the free-air export"}. Checked ${loc.lastChecked}.`,
    path: placePath(loc),
  });
}

export default async function PlacePage({ params }) {
  const { state, city, place } = await params;
  const loc = getPlace(state, city, place);
  if (!loc) notFound();
  const cityRecord = getCity(state, city);
  const status = AIR_STATUS[loc.airStatus] || AIR_STATUS.unconfirmed;
  const hours = hoursSummary(loc.hours);
  const region = regionForCode(loc.stateCode);
  const nearby = (cityRecord?.locations || []).filter((item) => item.id !== loc.id).slice(0, 6);
  const title = `Free Air For Tires at ${loc.name}, ${loc.city} ${directoryYear()} Updated`;
  const path = placePath(loc);

  return (
    <article className="section">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/states/", label: "States" },
            { href: `/states/${loc.stateSlug}/`, label: loc.state },
            { href: `/states/${loc.stateSlug}/${loc.citySlug}/`, label: loc.city },
            { href: path, label: loc.name },
          ]}
        />
        <PageHeader
          kicker={`${kindLabel(loc.kind)} · ${status.label}`}
          title={title}
          lede={loc.notes}
        />
        <p className="actions place-actions">
          {loc.phone ? <a className="action-primary" href={telHref(loc.phone)}>Call {loc.phone}</a> : null}
          <a className="action-primary" href={directionsUrl(loc)} target="_blank" rel="noopener noreferrer">Directions</a>
          {loc.locationLink ? <a href={loc.locationLink} rel="noopener noreferrer">Google Maps</a> : null}
          {loc.website ? <a href={loc.website} rel="noopener noreferrer">Website</a> : null}
        </p>
        <dl className="place-facts">
          <div>
            <dt>Address</dt>
            <dd>
              {loc.address ? <>{loc.address}<br /></> : null}
              {loc.city}, {loc.stateCode} {loc.postalCode || ""}
              {loc.county ? <> · {loc.county}</> : null}
            </dd>
          </div>
          <div>
            <dt>Air status</dt>
            <dd>{status.label}. {status.hint}</dd>
          </div>
          {hours ? <div><dt>Hours</dt><dd>{hours}</dd></div> : null}
          {loc.rating ? (
            <div>
              <dt>Google rating</dt>
              <dd>{loc.rating}{loc.reviews ? ` from ${loc.reviews} reviews` : ""}</dd>
            </div>
          ) : null}
          <div>
            <dt>Source</dt>
            <dd>{SOURCE_LABEL[loc.source] || loc.source}. Last checked {loc.lastChecked}.</dd>
          </div>
        </dl>
        <p className="method-note">
          <Link href={`/states/${loc.stateSlug}/${loc.citySlug}/`}>All places in {loc.city}</Link>
          {" · "}
          <Link href={`/states/${loc.stateSlug}/`}>{loc.state}</Link>
          {region ? <> · <Link href={`/regions/${region.slug}/`}>{region.name}</Link></> : null}
          {hasZipPage(loc.postalCode) ? <> · <Link href={`/zips/${loc.postalCode}/`}>ZIP {loc.postalCode}</Link></> : null}
          {loc.chain && CHAIN_PAGES.has(loc.chain) ? <> · <Link href={`/chains/${loc.chain}/`}>Chain page</Link></> : null}
          {loc.stateCode === "CA" ? <> · <Link href="/guides/california-free-air-law/">California law</Link></> : null}
          {loc.stateCode === "CT" ? <> · <Link href="/guides/connecticut-free-air-law/">Connecticut law</Link></> : null}
        </p>
        <AdSlot />
        {nearby.length ? (
          <>
            <h2>Other places in {loc.city}</h2>
            <ul className="search-results">
              {nearby.map((item) => (
                <li key={item.id}>
                  <Link href={placePath(item)}>
                    <strong>{item.name}</strong>
                    <span>{item.address ? `${item.address} · ` : ""}{AIR_STATUS[item.airStatus]?.label || "Listed"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [{ ...placeSchema(loc, `${SITE}${path}`), url: `${SITE}${path}` }],
          }}
        />
      </div>
    </article>
  );
}
