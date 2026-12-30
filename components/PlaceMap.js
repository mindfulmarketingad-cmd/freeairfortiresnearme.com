import DirectionsLink from "./DirectionsLink";
import PlaceMapCanvas from "./PlaceMapCanvas";
import {
  listingAddressQuery,
  listingCoordinates,
  listingDirectionsHref,
  listingMapEmbedSrc,
  listingMapLabel,
} from "../lib/place-map";

export default function PlaceMap({ loc, name, color }) {
  const coords = listingCoordinates(loc);
  const addressQuery = listingAddressQuery(loc);
  if (!coords && !addressQuery) return null;

  const label = listingMapLabel(loc, name);
  const directionsHref = listingDirectionsHref(loc);

  return (
    <figure className="place-map">
      {coords ? (
        <PlaceMapCanvas lat={coords.lat} lng={coords.lng} label={label} color={color} />
      ) : (
        <div className="place-map-frame">
          <iframe
            src={listingMapEmbedSrc(loc)}
            title={label}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
      <figcaption className="place-map-caption">
        <span>{label}</span>
        {directionsHref ? (
          <DirectionsLink loc={loc} name={name}>
            Get directions
          </DirectionsLink>
        ) : null}
      </figcaption>
    </figure>
  );
}
