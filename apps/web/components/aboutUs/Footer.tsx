import Link from "next/link";

// Footer links in an array again: add or remove a link by changing this list.
// "/#..." means: go to the homepage, then scroll to that section (works from any page).
const pageLinks = [
  { label: "Templates", href: "/templates" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "FAQ", href: "/#faq" },
  { label: "Pricing", href: "/pricing" },
  { label: "Log in", href: "/login" },
];

export default function Footer() {
  return (
    // Same dark colour as the FAQ form panel, so the page ends in the same style
    <footer className="bg-[#1c1917] px-6 pt-16 pb-8 text-[#fff8f2] md:px-16 xl:px-32">
      {/* 1 column on phones, 3 columns from md up */}
      <div className="grid gap-12 md:grid-cols-3">
        {/* Column 1: logo + one-line description */}
        <div>
          <Link href="/" className="text-2xl font-bold uppercase">
            Save the seat
          </Link>
          <p className="mt-4 max-w-xs text-stone-400">
            Invitation websites for weddings, birthdays and baptisms. One link, every answer.
          </p>
        </div>

        {/* Column 2: page links */}
        <nav>
          <h3 className="text-sm font-bold uppercase tracking-widest text-stone-400">Explore</h3>
          <ul className="mt-4 space-y-2 text-lg">
            {pageLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-stone-400">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Column 3: contact. Replace the email and Instagram with your real ones */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-stone-400">Contact</h3>
          <ul className="mt-4 space-y-2 text-lg">
            <li>
              {/* mailto: opens the visitor's email app */}
              <a href="mailto:hello@savetheseat.com" className="hover:text-stone-400">
                hello@savetheseat.com
              </a>
            </li>
            <li>
              {/* target="_blank" opens Instagram in a new tab */}
              <a
                href="https://instagram.com/savetheseat"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-400"
              >
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom line: thin divider + copyright */}
      <div className="mt-16 border-t border-stone-700 pt-6 text-sm text-stone-500">
        © 2026 SaveTheSeat. All rights reserved.
      </div>
    </footer>
  );
}
