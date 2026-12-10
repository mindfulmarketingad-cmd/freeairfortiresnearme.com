import AirMap from "../../components/AirMap";
import JsonLd from "../../components/JsonLd";
import { pageMeta, SITE, SITE_NAME } from "../../lib/site";

const title = "Free Air for Tires Near Me";
const description =
  "Interactive map of free air for tires near me. Search a ZIP code or city, use your location, and see gas stations and tire shops in the current view.";

export const metadata = pageMeta({
  title,
  description,
  path: "/map/",
});

export default function MapPage() {
  return (
    <section className="map-stage">
      <link rel="preload" href="/data/map.json" as="fetch" crossOrigin="anonymous" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: SITE_NAME,
          url: `${SITE}/map/`,
          description,
        }}
      />
      <AirMap heading="Free Air for Tires Near Me" />
    </section>
  );
}
