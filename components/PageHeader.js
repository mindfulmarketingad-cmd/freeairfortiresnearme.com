import { LAST_CHECKED } from "../lib/site";

export default function PageHeader({ kicker, title, lede, children }) {
  return (
    <header className="page-head">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h1>{title}</h1>
      <p className="updated-line">Updated {LAST_CHECKED}. Source: Google Maps export for free tire air.</p>
      {lede ? <p className="lede">{lede}</p> : null}
      {children}
    </header>
  );
}
