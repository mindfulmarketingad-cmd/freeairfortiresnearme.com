import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <input id="nav-toggle" className="nav-toggle" type="checkbox" />
        <div className="header-bar">
          <Link href="/" className="brand">
            <img src="/logo.svg" alt="FreeAir for tires near me" width="230" height="36" />
          </Link>
          <div className="header-tools">
            <label className="menu-button" htmlFor="nav-toggle">
              <span className="menu-open">Menu</span>
              <span className="menu-close">Close</span>
            </label>
            <Link href="/map/" className="nav-cta header-find">
              Find Air
            </Link>
          </div>
        </div>
        <nav className="site-nav" aria-label="Primary">
          <Link href="/" className="nav-home">
            Home
          </Link>
          <Link href="/map/">Map</Link>
          <Link href="/states/">States</Link>
          <Link href="/regions/">Regions</Link>
          <Link href="/chains/">Chains</Link>
          <Link href="/free-air/">Free air</Link>
          <Link href="/zips/" className="nav-secondary">
            ZIP codes
          </Link>
          <Link href="/add-a-location/" className="nav-secondary">
            Add a location
          </Link>
          <Link href="/guides/" className="nav-secondary">
            Guides
          </Link>
          <Link href="/map/" className="nav-cta nav-cta-desktop">
            Find Air
          </Link>
        </nav>
      </div>
    </header>
  );
}
