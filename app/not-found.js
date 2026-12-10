import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap prose">
        <h1>Page not found</h1>
        <p>That address is not in the directory. Try the search on the home page or browse by state.</p>
        <p>
          <Link href="/">Home</Link> · <Link href="/states/">States</Link>
        </p>
      </div>
    </section>
  );
}
