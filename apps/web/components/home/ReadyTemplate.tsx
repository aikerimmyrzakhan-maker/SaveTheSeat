import Link from "next/link";
import Image from "next/image";

export default function ReadyTemplate() {
  return (
    <section id="readyTemplate" className="px-6 py-20 md:px-16 xl:px-32 bg-[#fff8f2]">
      <div className="flex flex-col gap-10 md:flex-row xl:gap-20">
        {/* Photo column: fixed width per screen size, never squeezed */}
        <div className="shrink-0 md:w-72 xl:w-[520px]">
          <Image
            src="/images/ready-template.png"
            alt="Wedding table with flowers"
            width={752}
            height={1128}
            className="aspect-[19/20] w-full object-cover"
          />
        </div>

        {/* Text column: same height as the photo, button pushed to the bottom */}
        <div className="flex max-w-6xl flex-1 flex-col">
          <h2 className="text-5xl font-bold uppercase xl:whitespace-nowrap leading-none text-black xl:text-7xl">
            Ready template
          </h2>
          <p className="mt-6 xl:mt-15 text-lg text-stone-800 md:text-justify xl:text-2xl ">
            Fall in love with one of our designs, and we’ll make it yours. Send us your names, date,
            venue and photos, and we’ll prepare your invitation website for you.
          </p>
          <ul className="mt-1 xl:mt-2 text-lg text-stone-800 xl:text-2xl xl:leading-relaxed">
            <li>✓ Your names, date, venue and schedule</li>
            <li>✓ Your own photos</li>
            <li>✓ Small changes to colours and text</li>
            <li>✓ Ready in a few days</li>
          </ul>
          <Link
            href="/templates"
            className="mt-6 self-start rounded-xl bg-black px-6 py-3 text-lg font-bold text-white hover:bg-stone-800 md:mt-auto xl:px-10 xl:py-5 xl:text-2xl"
          >
            Choose a template
          </Link>
        </div>
      </div>
    </section>
  );
}
