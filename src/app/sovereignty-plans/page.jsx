import Link from "next/link";
import { PlanHero, AreasGrid, Process, AfterPlan } from "@/components/sovereignty/PlanContent";

export default function Overview() {
  return <><PlanHero title="Tribal Sovereignty Plans"><p className="sp-lead">Listen. Map. Plan. A written plan for each area your Nation chooses.</p><div className="sp-actions"><Link className="sp-button" href="#areas">See the twelve areas <span aria-hidden="true">↓</span></Link><Link className="sp-button sp-button-outline" href="/contact?for=government#booking">Book a conversation <span aria-hidden="true">→</span></Link></div><div className="sp-promises"><p><span>01</span> We analyze your systems.</p><p><span>02</span> We deliver a written plan you keep.</p><p><span>03</span> Each plan comes with one prepared grant application.</p></div></PlanHero><AreasGrid /><div className="sp-stone"><Process /></div><AfterPlan /></>;
}
