import { PlanHero, Process, AfterPlan } from "@/components/sovereignty/PlanContent";
export const metadata = { title: "How Sovereignty Plans Work" };
export default function HowItWorks() { return <><PlanHero title="A clear process. A plan you keep."><p className="sp-lead">Your Nation sets the priorities. We listen, map the systems, and prepare a written path forward.</p></PlanHero><Process full /><AfterPlan /></>; }
