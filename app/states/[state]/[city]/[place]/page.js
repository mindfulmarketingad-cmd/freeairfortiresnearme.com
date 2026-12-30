import Link from "next/link";
import { notFound } from "next/navigation";
import Photo from "../../../../../components/Photo";
import AdSlot from "../../../../../components/AdSlot";
import Breadcrumbs from "../../../../../components/Breadcrumbs";
import DirectionsLink from "../../../../../components/DirectionsLink";
import JsonLd from "../../../../../components/JsonLd";
import PageHeader from "../../../../../components/PageHeader";
import PlaceMap from "../../../../../components/PlaceMap";
import { AIR_STATUS } from "../../../../../lib/brands";
import { brandList, getCity, locations, placeSchema } from "../../../../../lib/catalog";
import { allPlaceParams, getPlace, hasZipPage, placePath, regionForCode } from "../../../../../lib/directory";
import { displayAddress, displayName, formatChecked, hoursSummary, kindLabel, repairText, telHref } from "../../../../../lib/format";
import { placeDescription, placeTitle } from "../../../../../lib/seo";
import { pageMeta, SITE, SOURCE_LABEL } from "../../../../../lib/site";

const CHAIN_PAGES = new Set(brandList().map((brand) => brand.id));

export function generateStaticParams() {
  return allPlaceParams();
}

export const dynamicParams = false;

function distanceMiles(a, b) {
  const R = 3958.8;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function nearestTo(loc, count) {
  return locations
    .filter((item) => item.id !== loc.id && Math.abs(item.lat - loc.lat) < 3 && Math.abs(item.lng - loc.lng) < 4)
    .map((item) => ({ item, miles: distanceMiles(loc, item) }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, count);
}

export async function generateMetadata({ params }) {
  const { state, city, place } = await params;
  const loc = getPlace(state, city, place);
  if (!loc) return {};
  return pageMeta({
    title: placeTitle(loc),
    description: placeDescription(loc),
    path: placePath(loc),
  });
}

export default async function PlacePage({ params }) {
  const { state, city, place } = await params;
  const loc = getPlace(state, city, place);
  if (!loc) notFound();
  const status = AIR_STATUS[loc.airStatus] || AIR_STATUS.unconfirmed;
  const hours = hoursSummary(loc.hours);
  const region = regionForCode(loc.stateCode);
  const nearby = nearestTo(loc, 8);
  const title = placeTitle(loc);
  const path = placePath(loc);
  const photo = String(loc.photo || loc.streetView || "").replace(/=w\d+-h\d+/, "=w1200-h750");

  return (
    <article className="section">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/states/", label: "States" },
            { href: `/states/${loc.stateSlug}/`, label: loc.state },
            { href: `/states/${loc.stateSlug}/${loc.citySlug}/`, label: loc.city },
            { href: path, label: displayName(loc.name) },
          ]}
        />
        <PageHeader
          kicker={`${kindLabel(loc.kind)} · ${status.label}`}
          title={title}
          lede={loc.notes ? repairText(loc.notes) : undefined}
        />
        {photo ? (
          <Photo
            src={photo}
            alt={`${displayName(loc.name)}, ${loc.city}, ${loc.stateCode}`}
            className="place-photo"
            width={1200}
            height={750}
            eager
          />
        ) : null}
        <p className="actions place-actions">
          {loc.phone ? <a className="action-primary" href={telHref(loc.phone)}>Call {loc.phone}</a> : null}
          <DirectionsLink className="action-primary" loc={loc} name={displayName(loc.name)} />
          {loc.locationLink ? <a href={loc.locationLink} rel="noopener noreferrer">Google Maps</a> : null}
          {loc.website ? <a href={loc.website} rel="noopener noreferrer">Website</a> : null}
        </p>
        <dl className="place-facts">
          <div>
            <dt>Address</dt>
            <dd>
              {loc.address ? <>{displayAddress(loc.address)}<br /></> : null}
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
            <dd>{SOURCE_LABEL[loc.source] || loc.source}. Last checked {formatChecked(loc.lastChecked)}.</dd>
          </div>
        </dl>
        <PlaceMap loc={loc} name={displayName(loc.name)} color={status.color} />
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
          <section className="related-block">
            <h2>Free air nearby</h2>
            <p>The closest other places to {displayName(loc.name)}, by straight-line distance.</p>
            <ol className="nearby-list">
              {nearby.map(({ item, miles }) => {
                const near = AIR_STATUS[item.airStatus] || AIR_STATUS.unconfirmed;
                return (
                  <li key={item.id} style={{ "--status": near.color }}>
                    <span className="nearby-dist">{miles < 0.1 ? "<0.1" : miles.toFixed(1)} mi</span>
                    <div>
                      <span className="li-status">{near.label}</span>
                      <Link href={placePath(item)}><strong>{displayName(item.name)}</strong></Link>
                      <span className="nearby-addr">
                        {item.address ? `${displayAddress(item.address)}, ` : ""}{item.city}, {item.stateCode}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p>
              <Link href={`/states/${loc.stateSlug}/${loc.citySlug}/`}>All places in {loc.city}</Link>
              {" · "}
              <Link href={`/states/${loc.stateSlug}/`}>All places in {loc.state}</Link>
            </p>
          </section>
        ) : null}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [{ ...placeSchema(loc, `${SITE}${path}`), name: displayName(loc.name), url: `${SITE}${path}` }],
          }}
        />
      </div>
    </article>
  );
}
