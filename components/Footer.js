import Link from "next/link";
import { LAST_CHECKED } from "../lib/site";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-brand">FreeAir</p>
          <p>
            A directory of places that offer free air for tires. Listings come from Google Maps,
            checked {LAST_CHECKED}. Pumps break, and a listing is not a promise that the hose works today.
          </p>
        </div>
        <div>
          <p className="footer-label">Directory</p>
          <Link href="/">Home</Link>
          <Link href="/map/">Map</Link>
          <Link href="/states/">States</Link>
          <Link href="/regions/">Regions</Link>
          <Link href="/chains/">Chains</Link>
          <Link href="/free-air/">Free air</Link>
          <Link href="/zips/">ZIP codes</Link>
          <Link href="/add-a-location/">Add a location</Link>
        </div>
        <div>
          <p className="footer-label">Guides</p>
          <Link href="/guides/how-to-use-an-air-pump/">How to use an air pump</Link>
          <Link href="/guides/correct-tire-pressure/">Correct tire pressure</Link>
          <Link href="/guides/california-free-air-law/">California law</Link>
          <Link href="/guides/connecticut-free-air-law/">Connecticut law</Link>
          <Link href="/blog/">Blog</Link>
          <Link href="/blog/how-to-use-air-pump-at-gas-station/">How to use an air pump</Link>
          <Link href="/blog/what-does-psi-stand-for/">What does PSI stand for?</Link>
          <Link href="/blog/best-portable-tire-inflators/">Best portable tire inflators</Link>
          <Link href="/blog/best-tire-pressure-gauges/">Best tire pressure gauges</Link>
          <Link href="/blog/best-tire-repair-kits/">Best tire repair kits</Link>
        </div>
        <div>
          <p className="footer-label">Company</p>
          <Link href="/about/">About</Link>
          <Link href="/contact/">Contact</Link>
          <Link href="/privacy/">Privacy</Link>
          <Link href="/terms/">Terms</Link>
          <Link href="/affiliate-disclosure/">Affiliate disclosure</Link>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>© {new Date().getFullYear()} Free Air for Tires Near Me. Not affiliated with the chains or agencies named here.</p>
      </div>
    </footer>
  );
}
