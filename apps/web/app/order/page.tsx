import Navbar from "@/components/pricing/NavbarPricing";
import Footer from "@/components/home/Footer";
import OrderForm from "@/components/order/OrderForm";

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#fff8f2]">
        <OrderForm templateId={Number(template)} />
      </main>
      <Footer />
    </div>
  );
}
