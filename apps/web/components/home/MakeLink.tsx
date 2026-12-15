import Link from "next/link";
import Image from "next/image";
 
export default function MakeLink() {
  return (
   <section id="makeLink" className="px-6 py-10 md:px-16 xl:px-32 bg-[#fff8f2]">
      {/* md:flex-row-reverse: same as ReadyTemplate, but the photo goes to the RIGHT */}
      <div className="flex flex-col gap-10 md:flex-row-reverse xl:gap-20">
        {/* Photo column (first in the code, but shown on the right) */}
        <div className="shrink-0 md:w-72 xl:w-[520px]">
          <Image
            src="/images/make-link.png"
            alt="Birthday cake with balloons and a Happy Birthday banner"
            width={752}
            height={1128}
            className="aspect-[19/20] w-full object-cover"
          />
        </div>
 
        {/* Text column on the left, button pushed to the bottom of the photo */}
        <div className="flex flex-1 flex-col">
          <h2 className="text-5xl font-bold uppercase leading-none text-black xl:whitespace-nowrap xl:text-7xl">
            Make your own link
          </h2>
          <p className="mt-6 text-lg text-stone-800 md:text-justify xl:mt-8 xl:text-2xl">
            Choose a template from our large collection and edit the text and dates yourself. Save
            your changes, and you’ll get a fully working invitation website link, no help from us
            needed.
          </p>
          <ul className="mt-2 text-lg text-stone-800 xl:text-2xl xl:leading-relaxed">
            <li>✓ Customize your invitation with personal details</li>
            <li>✓ Instant result</li>
            <li>✓ Share the link with your guests easily</li>
            <li>✓ Our most affordable option</li>
          </ul>
          <Link
            href="/create-link"
            className="mt-6 self-start rounded-xl bg-black px-6 py-3 text-lg font-bold text-white hover:bg-stone-800 md:mt-auto xl:px-10 xl:py-5 xl:text-2xl"
          >
            Start designing
          </Link>
        </div>
      </div>
    </section>
  );
}
 