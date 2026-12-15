import Navbar from "@/components/pricing/NavbarPricing";
import Footer from "@/components/home/Footer";
import GuestListContent from "@/components/guests/GuestListContent";

export default async function GuestsPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#fff8f2]">
        <GuestListContent orderId={Number(orderId)} />
      </main>
      <Footer />
    </div>
  );
}