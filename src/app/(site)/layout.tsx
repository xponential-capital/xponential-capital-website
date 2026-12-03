import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Tracker } from "@/components/Tracker";
import { SmoothScroll } from "@/components/SmoothScroll";
import { TermTips } from "@/components/TermTips";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Tracker />
      <SmoothScroll />
      <TermTips />
    </>
  );
}
