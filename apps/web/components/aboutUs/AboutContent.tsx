import Link from "next/link";
import Image from "next/image";
 
// The numbers in the dark strip. These are EXAMPLES: use real ones or remove the strip.
const stats = [
  { number: "120+", label: "celebrations" },
  { number: "8,000", label: "guest replies" },
  { number: "3", label: "ways to create your invitation" },
];
 
const values = [
  { title: "Beautiful design", text: "Every invitation should feel as special as the day itself." },
  { title: "Easy for guests", text: "No apps, no accounts. One link, one tap to reply." },
  { title: "Made with care", text: "Real people behind every website, ready to help when you need it." },
];
 
export default function AboutContent() {
  return (
    <>
      {/* 1. STORY: same photo + text layout as ReadyTemplate */}
      <section className="bg-[#fff8f2] px-6 pt-32 pb-20 md:px-16 xl:px-32">
        <div className="flex flex-col gap-10 md:flex-row leading-none xl:gap-20">
          <div className="shrink-0 md:w-80 xl:w-[520px]">
            {/* Replace with a photo of you, e.g. /images/about-me.png */}
            <Image
              src="/images/about.png"
              alt="Bride and groom walking in a garden"
              width={800}
              height={840}
              className="aspect-[19/20] w-full object-cover"
            />
          </div>
          <div className="flex-1">
            <h1 className="mt-2 text-5xl font-bold uppercase leading-none text-black xl:text-7xl">
              The story behind SaveTheSeat
            </h1>
            <p className="mt-8 text-lg text-stone-800 xl:text-2xl">
              It started with a simple problem: chasing guests for answers. Messages, calls, lost
              lists, and still no idea how many kids were coming.
            </p>
            <p className="mt-4 text-lg text-stone-800 xl:text-2xl">
              So we built one link that does it all. Guests reply in seconds, and the guest list
              updates by itself, while you get a beautiful invitation website.
            </p>
            {/* Put your real name here */}
            <p className="mt-8 text-2xl italic text-black">— Nazigul Mukasheva, founder</p>
          </div>
        </div>
      </section>
 
      {/* 2. NUMBERS: dark strip, 3 columns from md up */}
      <section className="grid gap-10 bg-[#1c1917] px-6 py-16 text-center text-[#fff8f2] md:grid-cols-3 md:px-16 xl:px-32">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="text-5xl font-bold xl:text-7xl">{stat.number}</p>
            <p className="mt-2 text-lg text-stone-400">{stat.label}</p>
          </div>
        ))}
      </section>
 
      {/* 3. VALUES: three columns, each with a thin black line on top */}
      <section className="bg-[#fff8f2] px-6 py-20 md:px-16 xl:px-32">
        <h2 className="text-center text-4xl font-bold uppercase leading-none text-black xl:text-6xl">
          What we care about
        </h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3 xl:mt-16">
          {values.map((value) => (
            <div key={value.title} className="border-t-2 border-black pt-6">
              <h3 className="text-2xl font-bold text-black xl:text-3xl">{value.title}</h3>
              <p className="mt-3 text-lg text-stone-700 xl:text-xl">{value.text}</p>
            </div>
          ))}
        </div>
      </section>
 
      {/* 4. CALL TO ACTION */}
      <section className="bg-[#fff8f2] px-6 pt-8 pb-24 text-center md:px-16 xl:px-32">
        <h2 className="text-4xl font-bold uppercase leading-none text-black xl:text-6xl">
          Let’s save your seats
        </h2>
        <p className="mt-4 text-lg text-stone-700 xl:text-xl">
          Pick a template or tell us about your dream invitation.
        </p>
        <Link
          href="/pricing"
          className="mt-8 inline-block rounded-xl bg-black px-8 py-4 text-lg font-bold text-white hover:bg-stone-800 xl:px-10 xl:py-5 xl:text-2xl"
        >
          See pricing
        </Link>
      </section>
    </>
  );
}
 