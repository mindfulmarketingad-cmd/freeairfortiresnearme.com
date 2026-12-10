import Breadcrumbs from "../../components/Breadcrumbs";
import { pageMeta } from "../../lib/site";

const description =
  "Privacy policy for Free Air for Tires Near Me, including how Google AdSense uses cookies and how to opt out of personalized ads.";

export const metadata = pageMeta({
  title: "Privacy Policy",
  description,
  path: "/privacy/",
});

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="wrap prose">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/privacy/", label: "Privacy" }]} />
        <h1>Privacy policy</h1>
        <p>This policy describes what this static directory does with information. It was last updated on December 10, 2026.</p>
        <h2>Information the site collects</h2>
        <p>
          The pages are static. Searching for a ZIP code or using browser location happens on your device. The location
          index is downloaded to your browser so the search can run. That lookup is not sent to us as a form. If you
          email a suggestion or a correction, we receive whatever you put in that email.
        </p>
        <p>
          The directory publishes business details that were already public: names, addresses, phone numbers, websites,
          hours, map links, and ratings. It does not publish private customer lists.
        </p>
        <h2>Google AdSense and advertising cookies</h2>
        <p>
          This site is set up for Google AdSense, publisher ca-pub-9332749804326149. Third-party vendors, including
          Google, use cookies to serve ads based on a user’s prior visits to this website and other websites. Google’s
          use of advertising cookies, including the DoubleClick cookie, enables it and its partners to serve ads based
          on visits to this site and other sites on the Internet.
        </p>
        <p>
          You may opt out of personalized advertising by visiting{" "}
          <a href="https://adssettings.google.com" rel="noopener noreferrer">Google Ads Settings</a>. You can also opt
          out of a third-party vendor’s use of cookies for personalized advertising by visiting{" "}
          <a href="https://optout.aboutads.info" rel="noopener noreferrer">aboutads.info</a>.
        </p>
        <p>
          The ads.txt file and the google-adsense-account meta tag identify this publisher to Google. Ad slots on the
          pages are labeled Advertisement so they are not confused with a free-air listing. We do not sell personal
          information.
        </p>
        <h2>Cookies we do not set for accounts</h2>
        <p>
          There is no user account and no login. If a future ad or measurement tool sets a cookie, the control for
          personalized ads remains the Google and aboutads.info links above.
        </p>
        <h2>Contact</h2>
        <p>
          Privacy questions can be emailed to hello@freeairfortiresnearme.com.
        </p>
      </div>
    </section>
  );
}
