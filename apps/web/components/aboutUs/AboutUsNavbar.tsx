import Link from "next/link";
import AuthButton from "@/components/authButton/AuthButton";

const linkLine = "relative pb-1 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-white/60 after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100";
export default function AboutUsNavbar() {
  return (
    <header className="absolute inset-x-0 top-0 z-50">
        <nav className="flex items-center justify-between px-6 py-4 md:px-10">
        <Link href="/" className="text-xl font-semibold text-black">
          SAVE THE SEAT
        </Link>

        <div className="hidden gap-10 text-base text-black md:flex">
          <a href="/templates" className={linkLine}>Templates</a>
          <a href="/" className={linkLine}>Home Page</a>
          <a href="/pricing" className={linkLine}>Pricing</a>
          
        </div>

        <AuthButton className={`${linkLine} text-white py-2`} light />
      </nav>
    </header>
  );
}