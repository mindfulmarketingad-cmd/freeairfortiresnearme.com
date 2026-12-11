import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <input id="nav-toggle" className="nav-toggle" type="checkbox" />
        <div className="header-bar">
          <Link href="/" className="brand">
            <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
              <rect x="1" y="1" width="38" height="38" fill="#1b1c1f" />
              <circle cx="20" cy="20" r="12" fill="none" stroke="#4cb963" strokeWidth="4" />
              <path d="M20 20 27 13" stroke="#ffffff" strokeWidth="3" strokeLinecap="square" />
              <rect x="17.5" y="17.5" width="5" height="5" fill="#ffffff" />
            </svg>
            <span className="brand-text">
              <strong>FreeAir</strong>
              <small>FOR TIRES NEAR ME</small>
            </span>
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
          <Link href="/blog/">Blog</Link>
          <Link href="/map/" className="nav-cta nav-cta-desktop">
            Find Air
          </Link>
        </nav>
      </div>
    </header>
  );
}
