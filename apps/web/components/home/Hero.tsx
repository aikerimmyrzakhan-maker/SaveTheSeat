import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    // Frame: fills the screen, children are positioned inside it
    <section className="relative h-screen">
      {/* Bottom layer: the photo */}
      <div className="absolute inset-0">
        <Image
          src="/images/wedding-photo.png"
          alt="Bride and groom"
          fill
          priority
          className="object-cover"
        />
      </div>

      {/* Middle layer: dark see-through overlay */}
      <div className="absolute inset-0 bg-black/40" />


      {/* Top layer: text, centered */}
      <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col items-center justify-center px-6 text-center text-white">
        <p className="text-lg uppercase tracking-widest text-white/80 ">
          Wedding &amp; celebration invitations
        </p>

        <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-7xl whitespace-nowrap">
          No more chasing guests for answers
        </h1>

        <p className="mt-6 text-2xl text-white/80">
          Send one invitation link. Guests reply in seconds, and your guest list, headcount and kids’ count update by themselves.

        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/register"
            className="rounded-full bg-white px-6 py-3 text-stone-900 hover:bg-white/90"
          >
            Create your invitation
          </Link>
          <Link
            href="/#how-it-works"
            className="rounded-full border border-white px-6 py-3 text-white hover:bg-white/10"
          >
            See how it works
          </Link>
        </div>
      </div>
    </section>
  );
}
