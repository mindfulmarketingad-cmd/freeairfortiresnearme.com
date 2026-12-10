import Breadcrumbs from "../../components/Breadcrumbs";
import MailForm from "../../components/MailForm";
import { CONTACT_EMAIL, pageMeta } from "../../lib/site";

const description = "Contact Free Air for Tires Near Me about a listing, a correction, or a partnership question.";

export const metadata = pageMeta({
  title: "Contact",
  description,
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <section className="section">
      <div className="wrap prose">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/contact/", label: "Contact" }]} />
        <h1>Contact</h1>
        <p>
          Corrections and questions go to {CONTACT_EMAIL}. For a new place, use the{" "}
          <a href="/add-a-location/">add a location</a> page so the address fields are included.
        </p>
        <MailForm
          subject="Free Air directory"
          submitLabel="Email this message"
          fields={[
            { name: "name", label: "Your name", required: true, autoComplete: "name" },
            { name: "email", label: "Your email", type: "email", required: true, autoComplete: "email" },
            { name: "message", label: "Message", required: true, multiline: true, rows: 6 },
          ]}
        />
      </div>
    </section>
  );
}
