import Breadcrumbs from "../../components/Breadcrumbs";
import LocationForm from "../../components/LocationForm";
import { pageMeta } from "../../lib/site";

const description =
  "Add a free tire-air location or report a change. Include a public source. Submissions are saved in this browser and emailed.";

export const metadata = pageMeta({
  title: "Add a Free Air Location",
  description,
  path: "/add-a-location/",
});

export default function AddLocationPage() {
  return (
    <section className="section">
      <div className="wrap prose">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/add-a-location/", label: "Add a location" }]} />
        <h1>Add a location or report a change</h1>
        <p>
          Send a place that offers free air for tires, or a correction to one already listed. A public source is
          required for a new place: the business’s own page, a statute that covers that kind of station, or an
          OpenStreetMap feature tagged as free compressed air. Tips with no source are not added.
        </p>
        <LocationForm />
      </div>
    </section>
  );
}
