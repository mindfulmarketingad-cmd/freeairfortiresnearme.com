import Link from "next/link";
import { LAST_CHECKED } from "../lib/site";

export default function TrustBar() {
  return (
    <div className="trust-bar">
      <div className="wrap trust-inner">
        <span>Updated {LAST_CHECKED}</span>
        <Link href="/about/">How this directory is built</Link>
      </div>
    </div>
  );
}
