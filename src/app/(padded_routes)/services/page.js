import { FinalCTA, PageHero, SectionHeader } from "@/components/Marketing";
import { services } from "@/lib/siteContent";
import Link from "next/link";

export const metadata = {
  title: "Services",
  description: "Strategic funding, application development, project structuring, owner's representation, and delivery support.",
};

export default function Services() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="A serious service matrix for public funding and infrastructure delivery."
        description="Amerind supports the full path from opportunity assessment through application development, project structuring, owner representation, delivery, and compliance-aware closeout."
      />
      <section className="bg-[#eeeae0] px-5 py-12 md:px-8"><div className="mx-auto max-w-7xl"><p className="mono-eyebrow text-xs font-bold uppercase tracking-widest text-[#1d4a42]">A starting point for Tribal leadership</p><h2 className="mt-4 text-3xl text-[#1d4a42]">Tribal Sovereignty Plans</h2><p className="mt-4 max-w-3xl leading-7">Choose from twelve areas. We listen, map your systems, and deliver a written plan with one prepared grant application for each area. Your Nation owns the work. Implementation comes later, when the Tribe asks.</p><Link href="/sovereignty-plans" className="mt-6 inline-flex min-h-12 items-center rounded-sm bg-[#1d4a42] px-5 py-3 font-semibold text-[#fbfaf6]">Explore Sovereignty Plans →</Link></div></section>
      <section className="px-5 py-20 md:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Service Matrix"
            title="The work is structured around clear outputs."
            description="Each engagement is scoped to the funding opportunity, owner capacity, delivery risk, and timeline."
          />
          <div className="mt-10 overflow-hidden rounded-lg border border-[#e1dacb] bg-white">
            <div className="hidden grid-cols-[1fr_1.3fr_1.2fr_1fr_1.2fr] bg-[#18352d] px-5 py-4 text-sm font-semibold text-white lg:grid">
              <div>Category</div>
              <div>What Amerind Does</div>
              <div>Outputs</div>
              <div>Best-Fit Clients</div>
              <div>Example Use Case</div>
            </div>
            {services.map((service) => (
              <article key={service.title} className="grid gap-4 border-t border-[#e1dacb] p-5 lg:grid-cols-[1fr_1.3fr_1.2fr_1fr_1.2fr]">
                <h2 className="text-lg font-semibold text-[#18352d]">{service.title}</h2>
                <p className="text-sm leading-6 text-[#56645f]">{service.summary}</p>
                <p className="text-sm leading-6 text-[#56645f]">{service.outputs}</p>
                <p className="text-sm leading-6 text-[#56645f]">{service.clients}</p>
                <p className="text-sm leading-6 text-[#56645f]">{service.useCase}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
