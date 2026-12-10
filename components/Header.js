import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <div className="header-bar">
          <Link href="/" className="brand">
            <img src="/logo.svg" alt="FreeAir for tires near me" width="230" height="36" />
          </Link>
          <Link href="/map/" className="nav-cta header-find">
            Find Air
          </Link>
        </div>
        <nav className="site-nav" aria-label="Primary">
          <Link href="/" className="nav-home">
            Home
          </Link>
          <Link href="/map/">Map</Link>
          <Link href="/states/">
            <span className="nav-full">By state</span>
            <span className="nav-short">States</span>
          </Link>
          <Link href="/chains/">
            <span className="nav-full">By chain</span>
            <span className="nav-short">Chains</span>
          </Link>
          <Link href="/add-a-location/">
            <span className="nav-full">Add a location</span>
            <span className="nav-short">Add</span>
          </Link>
          <Link href="/map/" className="nav-cta nav-cta-desktop">
            Find Air
          </Link>
        </nav>
      </div>
    </header>
  );
}
