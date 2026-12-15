import { notFound } from "next/navigation";
import { designs } from "@/components/invite/designs";

export default async function TemplatePreview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const Design = designs[slug];   // find the design for this slug
  if (!Design) notFound();        // not in the list → 404 page
  return <Design />;              // no data → shows the demo couple
}