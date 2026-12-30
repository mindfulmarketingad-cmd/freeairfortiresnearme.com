import { listingDirectionsLinkProps } from "../lib/place-map";

export default function DirectionsLink({ loc, name, className, children = "Directions" }) {
  const props = listingDirectionsLinkProps(loc, name);
  if (!props) return null;
  return (
    <a className={className} {...props}>
      {children}
    </a>
  );
}
