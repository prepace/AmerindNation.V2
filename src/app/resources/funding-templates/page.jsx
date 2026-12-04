import Link from "next/link";
import FundingLibrary from "@/components/funding/FundingLibrary";
import "@/components/funding/funding.css";

export const metadata = {
  robots: { index: false },
  title: "Free Funding Templates",
  description: "Fill out ten funding and loan-preparation worksheets in your browser, or download Word, PDF, Excel, and Markdown files and the complete ZIP.",
  alternates: { canonical: "/resources/funding-templates" },
};

export default function FundingTemplates() {
  return (
    <div className="funding-page">
      <header className="funding-hero">
        <div className="pd-wrap funding-hero-inner">
          <Link className="pd-text-link" href="/funding-readiness">← Funding planning and loan preparation</Link>
          <h1>Free funding templates</h1>
          <p className="funding-lede">Build a funding file you can reuse. Download the documents you need or get the full pack.</p>
        </div>
      </header>
      <FundingLibrary />
    </div>
  );
}
