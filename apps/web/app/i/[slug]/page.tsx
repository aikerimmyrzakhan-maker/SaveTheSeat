import InvitePage from "@/components/invite/InvitePage";

export default async function CoupleWebsite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <InvitePage slug={slug} />;
}
