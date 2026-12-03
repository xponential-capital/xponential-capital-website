import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
    <Header />
    <main id="main">
    <section className="section">
      <div className="wrap not-found">
        <h1 style={{ fontSize: "var(--step-5)", lineHeight: 1 }}>This page doesn&apos;t exist.</h1>
        <p style={{ color: "var(--mist)", marginTop: "1.5rem" }}>
          It may have moved when the site was rebuilt.
        </p>
        <div className="actions">
          <Link href="/" className="button button-solid">
            Go to the Home Page
          </Link>
          <Link href="/areas" className="button">
            Browse Areas of Interest
          </Link>
        </div>
      </div>
    </section>
    </main>
    <Footer />
    </>
  );
}
