// Copy into apps/web/app/admin/page.tsx (replaces the old one)
// Use the same Navbar import as your profile page.
import Navbar from "@/components/pricing/NavbarPricing";
import AdminContent from "@/components/admin/AdminContent";
import Footer from "@/components/home/Footer";

export default function AdminPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#fff8f2]">
        <AdminContent />
      </main>
      <Footer />
    </>
  );
}
