import { PlanHero } from "@/components/sovereignty/PlanContent";
import ProposalBuilder from "@/components/sovereignty/ProposalBuilder";
export const metadata = { title: "Build and Download Your Sovereignty Plan Proposal", robots: { index: false, follow: true } };
export default function Request() {
  return <><PlanHero eyebrow="Your scope. Your copy." title="Build, sign, and download your proposal."><p className="sp-lead">Add your Nation's details, review the terms, and download your proposal with its invoice. You can sign electronically or download an unsigned copy first.</p><p className="sp-hero-note">No grant award or savings is promised. All terms are confirmed in writing.</p></PlanHero><ProposalBuilder request /></>;
}
