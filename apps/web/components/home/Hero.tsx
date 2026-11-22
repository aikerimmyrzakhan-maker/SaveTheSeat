import Link from "next/link";

export default function Hero() {
  return (
    <section className="px-6 py-20 md:px-10 md:py-32">
      <div className="max-w-2xl">
        <p className="text-sm uppercase tracking-widest text-stone-500">
          Wedding & celebration invitations
        </p>

        <h1 className="mt-4 text-4xl font-semibold leading-tight text-stone-900 md:text-6xl">
          Beautiful invitations your guests can answer in one click
        </h1>

        <p className="mt-6 text-lg text-stone-600">
          Choose a design, add your details and share one link. Guests reply
          online, and you always know who is coming — with their +1 and kids.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/register"
            className="rounded-full bg-stone-800 px-6 py-3 text-white hover:bg-stone-700"
          >
            Create your invitation
          </Link>
          <Link
            href="#how-it-works"
            className="rounded-full border border-stone-800 px-6 py-3 text-stone-800 hover:bg-stone-100"
          >
            See how it works
          </Link>
        </div>
      </div>
    </section>
  );
}