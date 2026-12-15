import Link from "next/link";
 
// The three steps live in a list (an "array").
// Below, .map() turns each item into one card, so you write the card HTML only once.
const steps = [
  {
    title: "Pick a design",
    text: "Choose one of our ready templates, make your own link, or order a custom website.",
  },
  {
    title: "Add your details",
    text: "Your names, date, venue, schedule and photos. Everything your guests need to know.",
  },
  {
    title: "Share one link",
    text: "Send it to your guests. They reply in seconds, and your guest list updates by itself.",
  },
];
 
export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#fff8f2] px-6 py-20 md:px-16 xl:px-32">
      {/* Small line + big centered heading */}
      <p className="text-center text-lg text-stone-600 xl:text-xl">Three simple steps</p>
      <h2 className="mt-2 text-center text-5xl font-bold uppercase leading-none text-black xl:text-7xl">
        How it works
      </h2>
 
      {/* grid: 1 column on phones, 3 columns from md up */}
      <div className="mt-12 grid gap-8 md:grid-cols-3 xl:mt-16 xl:gap-12">
        {steps.map((step, index) => (
          <div key={step.title} className="rounded-2xl bg-white p-10 xl:pb-24">
            {/* rounded-full on a square box makes a circle */}
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-xl font-bold text-white xl:h-14 xl:w-14">
              {index + 1}
            </div>
            <h3 className="mt-6 text-2xl font-bold text-black xl:text-3xl">{step.title}</h3>
            <p className="mt-3 text-lg text-stone-700 xl:text-xl">{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
 