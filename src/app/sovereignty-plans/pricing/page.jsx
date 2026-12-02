import { PlanHero } from "@/components/sovereignty/PlanContent";
import ProposalBuilder from "@/components/sovereignty/ProposalBuilder";
export const metadata = { title: "Sovereignty Plan Pricing" };
export default function Pricing() { return <><PlanHero eyebrow="A clear scope. A written agreement." title="Choose your areas. See your fees."><p className="sp-lead">Each area includes a written plan and one prepared grant application. Your Nation chooses where to begin.</p><p className="sp-hero-note">No grant award or savings is promised. All terms are confirmed in writing.</p></PlanHero><ProposalBuilder /></>; }
