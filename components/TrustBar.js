import Link from "next/link";
import { locations } from "../lib/catalog";
import { coveragePhrase } from "../lib/directory";
import { LAST_CHECKED } from "../lib/site";

export default function TrustBar() {
  return (
    <div className="trust-bar">
      <div className="wrap trust-inner">
        <span>{locations.length.toLocaleString("en-US")} places</span>
        <span>{coveragePhrase()}</span>
        <span>Updated {LAST_CHECKED}</span>
        <Link href="/about/">How this directory is built</Link>
      </div>
    </div>
  );
}
