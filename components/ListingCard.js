import Link from "next/link";
import DirectionsLink from "./DirectionsLink";
import Photo from "./Photo";
import { AIR_STATUS } from "../lib/brands";
import { brandList } from "../lib/catalog";
import { placePath } from "../lib/directory";
import { displayAddress, displayName, formatChecked, hoursSummary, kindLabel, repairText, telHref, thumbUrl } from "../lib/format";
import { SOURCE_LABEL } from "../lib/site";

const CHAIN_PAGES = new Set(brandList().map((brand) => brand.id));

export default function ListingCard({ loc, showCity = false }) {
  const hours = hoursSummary(loc.hours);
  const photo = thumbUrl(loc.photo || loc.streetView);
  return (
    <article className="listing" id={`p-${loc.id}`}>
      <Photo src={photo} alt={`${displayName(loc.name)} in ${loc.city}, ${loc.stateCode}`} />
      <div className="listing-body">
        <div className="listing-kicker">
          <span>{kindLabel(loc.kind)}</span>
          {loc.airStatus && AIR_STATUS[loc.airStatus] ? <span>{AIR_STATUS[loc.airStatus].label}</span> : null}
          {loc.status === "CLOSED_TEMPORARILY" ? <span className="flag">Temporarily closed</span> : null}
          {loc.chain && CHAIN_PAGES.has(loc.chain) ? (
            <Link href={`/chains/${loc.chain}/`}>Chain page</Link>
          ) : null}
        </div>
        <h3><Link href={placePath(loc)}>{displayName(loc.name)}</Link></h3>
        <p className="address">
          {loc.address ? <>{displayAddress(loc.address)}<br /></> : null}
          {showCity ? `${loc.city}, ` : null}
          {loc.stateCode}
          {loc.postalCode ? ` ${loc.postalCode}` : ""}
          {loc.county ? <span className="county"> · {loc.county}</span> : null}
        </p>
        {loc.notes ? <p className="note">{repairText(loc.notes)}</p> : null}
        <p className="meta">
          {loc.rating ? <span>{loc.rating} Google rating{loc.reviews ? ` · ${loc.reviews} reviews` : ""}</span> : null}
          {hours ? <span>{hours}</span> : null}
        </p>
        <p className="actions">
          {loc.phone ? <a className="action-primary" href={telHref(loc.phone)}>Call</a> : null}
          <DirectionsLink className="action-primary" loc={loc} name={displayName(loc.name)} />
          <Link href={placePath(loc)}>Details</Link>
          {loc.website ? (
            <a href={loc.website} rel="noopener noreferrer">
              Website
            </a>
          ) : null}
        </p>
        <p className="source-line">
          Source: {SOURCE_LABEL[loc.source] || loc.source}. Last checked {formatChecked(loc.lastChecked)}.
        </p>
      </div>
    </article>
  );
}
