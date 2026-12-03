import type { Metadata } from "next";
import { BackLink } from "@/components/BackLink";
import { ReportShelf } from "@/components/ReportShelf";
import { reportCards } from "@/lib/listings";

export const metadata: Metadata = {
  title: "Reports",
  description: "Quarterly, half-yearly and annual reports from Xponential Capital.",
};

export default function ReportsPage() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <BackLink href="/insights" />
          <h1>Reports</h1>
          <p className="lead">Our periodic reports on the portfolio, its performance and the markets we follow.</p>
        </div>
      </header>
      <section className="wrap section-tight" aria-label="All reports">
        <ReportShelf reports={reportCards()} />
      </section>
    </>
  );
}
