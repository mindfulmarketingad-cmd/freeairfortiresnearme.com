import Link from "next/link";
import Photo from "./Photo";
import { AIR_STATUS } from "../lib/brands";
import { brandList } from "../lib/catalog";
import { hoursSummary, kindLabel, telHref, thumbUrl } from "../lib/format";
import { SOURCE_LABEL } from "../lib/site";

const CHAIN_PAGES = new Set(brandList().map((brand) => brand.id));

export default function ListingCard({ loc, showCity = false }) {
  const hours = hoursSummary(loc.hours);
  const photo = thumbUrl(loc.photo || loc.streetView);
  return (
    <article className="listing" id={`p-${loc.id}`}>
      <Photo src={photo} alt={`${loc.name} in ${loc.city}, ${loc.stateCode}`} />
      <div className="listing-body">
        <div className="listing-kicker">
          <span>{kindLabel(loc.kind)}</span>
          {loc.airStatus && AIR_STATUS[loc.airStatus] ? <span>{AIR_STATUS[loc.airStatus].label}</span> : null}
          {loc.status === "CLOSED_TEMPORARILY" ? <span className="flag">Temporarily closed</span> : null}
          {loc.chain && CHAIN_PAGES.has(loc.chain) ? (
            <Link href={`/chains/${loc.chain}/`}>Chain page</Link>
          ) : null}
        </div>
        <h3>{loc.name}</h3>
        <p className="address">
          {loc.address ? <>{loc.address}<br /></> : null}
          {showCity ? `${loc.city}, ` : null}
          {loc.stateCode}
          {loc.postalCode ? ` ${loc.postalCode}` : ""}
          {loc.county ? <span className="county"> · {loc.county}</span> : null}
        </p>
        <p className="note">{loc.notes}</p>
        <p className="meta">
          {loc.rating ? <span>{loc.rating} Google rating{loc.reviews ? ` · ${loc.reviews} reviews` : ""}</span> : null}
          {hours ? <span>{hours}</span> : null}
        </p>
        <p className="actions">
          {loc.phone ? <a href={telHref(loc.phone)}>{loc.phone}</a> : null}
          {loc.website ? (
            <a href={loc.website} rel="noopener noreferrer">
              Website
            </a>
          ) : null}
          {loc.locationLink ? (
            <a href={loc.locationLink} rel="noopener noreferrer">
              Google Maps
            </a>
          ) : null}
        </p>
        <p className="source-line">
          Source: {SOURCE_LABEL[loc.source] || loc.source}. Last checked {loc.lastChecked}.
        </p>
      </div>
    </article>
  );
}
