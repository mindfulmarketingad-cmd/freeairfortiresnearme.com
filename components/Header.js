import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="brand">
          <img src="/logo.svg" alt="FreeAir for tires near me" width="230" height="36" />
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link href="/" className="nav-home">
            Home
          </Link>
          <Link href="/map/">Map</Link>
          <Link href="/states/">By state</Link>
          <Link href="/chains/">By chain</Link>
          <Link href="/add-a-location/">Add a location</Link>
          <Link href="/map/" className="nav-cta">
            Find Air
          </Link>
        </nav>
      </div>
    </header>
  );
}
