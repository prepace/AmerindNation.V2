import { Suspense } from "react";
import Builder from "@/components/planning-demo/Builder";

export const metadata = {
  title: "Build your proposal",
  description: "Choose planning areas for your government or organization and download a sample proposal with an itemized invoice.",
  alternates: { canonical: "/proposal" },
};

export default function ProposalPage() {
  return (
    <Suspense fallback={<p className="demo-builder-loading" role="status">Loading the proposal builder…</p>}>
      <Builder />
    </Suspense>
  );
}
