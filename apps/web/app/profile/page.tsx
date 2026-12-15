// Copy into apps/web/app/profile/page.tsx (replaces the old one)
// Use the SAME Navbar import as your templates page (the one with dark text on cream).
import Navbar from "@/components/pricing/NavbarPricing";
import ProfileContent from "@/components/profile/ProfileContent";
import Footer from "@/components/home/Footer";

export default function ProfilePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#fff8f2]">
        <ProfileContent />
      </main>
      <Footer />
    </>
  );
}
