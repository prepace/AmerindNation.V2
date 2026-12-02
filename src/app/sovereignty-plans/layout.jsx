import localFont from "next/font/local";
import { ProposalProvider } from "@/components/sovereignty/ProposalProvider";
import SectionNav from "@/components/sovereignty/SectionNav";
import { PlanContacts } from "@/components/sovereignty/PlanContent";
import "./sovereignty.css";

const serif = localFont({ src: [{ path: "../../../public/fonts/source-serif-4-400.ttf", weight: "400" }, { path: "../../../public/fonts/source-serif-4-600.ttf", weight: "600" }], variable: "--sp-serif", display: "swap" });
const sans = localFont({ src: [{ path: "../../../public/fonts/public-sans-400.ttf", weight: "400" }, { path: "../../../public/fonts/public-sans-600.ttf", weight: "600" }], variable: "--sp-sans", display: "swap" });

export const metadata = { title: "Tribal Sovereignty Plans", description: "Listen. Map. Plan. A written plan for each area your Nation chooses. The Tribe decides, owns, and keeps the work.", openGraph: { title: "Tribal Sovereignty Plans | Amerind Nation", description: "A written plan for each area your Nation chooses.", images: [] }, twitter: { card: "summary", title: "Tribal Sovereignty Plans | Amerind Nation", description: "A written plan for each area your Nation chooses.", images: [] } };

export default function Layout({ children }) {
  return <div className={`sp ${serif.variable} ${sans.variable}`}><ProposalProvider><a className="sp-skip" href="#plan-content">Skip to plan content</a><SectionNav /><div id="plan-content" tabIndex={-1}>{children}</div><PlanContacts /></ProposalProvider></div>;
}
