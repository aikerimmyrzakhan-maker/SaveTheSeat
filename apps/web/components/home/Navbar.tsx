import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-stone-200 bg-white">
        <nav className="flex items-center justify-between px-6 py-4 md:px-10">
        <Link href="/" className="text-xl font-semibold text-stone-800">
          SaveTheSeat
        </Link>

        <div className="hidden gap-8 text-sm text-stone-600 md:flex">
          <a href="#how-it-works" className="hover:text-stone-900">How it works</a>
          <a href="#templates" className="hover:text-stone-900">Templates</a>
          <a href="#pricing" className="hover:text-stone-900">Pricing</a>
        </div>

        <Link
          href="/login"
          className="rounded-full bg-stone-800 px-5 py-2 text-sm text-white hover:bg-stone-700"
        >
          Log in
        </Link>
      </nav>
    </header>
  );
}