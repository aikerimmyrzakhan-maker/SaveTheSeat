import Link from "next/link";
import Image from "next/image";
 
// One object per card. Change prices, texts and photos here, not in the HTML below.
// "popular: true" gives that card the black border and the "Most popular" badge.
const plans = [
  {
    title: "Make your own link",
    description: "Choose a template and fill in your details yourself.",
    price: "€20",
    note: "one-time",
    image: "/images/make-link.png",
    features: ["Any template", "Edit text, dates and photos", "Online RSVP", "Instant result"],
    button: "Start designing",
    href: "/pricing/own-link",
    popular: false,
  },
  {
    title: "Ready template",
    description: "Pick a design and we set everything up for you.",
    price: "€25",
    note: "one-time",
    image: "/images/ready-template.png",
    features: [
      "Everything in “Own link”",
      "We fill in your details",
      "Small colour and text changes",
      "Ready in a few days",
    ],
    button: "Choose a template",
    href: "/templates",
    popular: true,
  },
  {
    title: "Custom website",
    description: "A one-of-a-kind design made just for your celebration.",
    price: "from €50",
    note: "",
    image: "/images/wedding-photo.png",
    features: ["Unique design", "Design ideas from us", "Feedback rounds", "Online RSVP"],
    button: "Order now",
    href: "/pricing/custom",
    popular: false,
  },
];
 
const paymentMethods = ["Visa", "Mastercard", "American Express", "Apple Pay", "Google Pay"];
 
export default function PricingCards() {
  return (
    <section className="bg-[#fff8f2] px-6 pt-32 pb-20 md:px-16 xl:px-32">
      <p className="text-center text-lg text-stone-600 xl:text-xl">Pick the option that fits you</p>
      <h1 className="mt-2 text-center text-5xl font-bold uppercase leading-none text-black xl:text-7xl">
        Pricing
      </h1>
 
      {/* 1 column on phones, 3 from lg up. Grid makes all cards the same height */}
      <div className="mt-12 grid gap-8 lg:grid-cols-3 xl:mt-16 xl:gap-10">
        {plans.map((plan) => (
          // ring-2 = the black border on the popular card. The ? : picks a class based on popular
          <div
            key={plan.title}
            className={`flex flex-col bg-white ${plan.popular ? "ring-2 ring-black" : ""}`}
          >
            <Image
              src={plan.image}
              alt={plan.title}
              width={800}
              height={600}
              className="h-56 w-full object-cover xl:h-64"
            />
 
            {/* flex-1 + flex-col: the button is always at the very bottom of the card */}
            <div className="flex flex-1 flex-col p-8">
              {/* && means: only show the badge if popular is true */}
              {plan.popular && (
                <span className="mb-4 self-start bg-black px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
                  Most popular
                </span>
              )}
              <h2 className="text-2xl font-bold uppercase text-black xl:text-3xl">{plan.title}</h2>
              <p className="mt-3 text-lg text-stone-700">{plan.description}</p>
 
              <p className="mt-6 text-4xl font-bold text-black xl:text-5xl">
                {plan.price} <span className="text-base font-normal text-stone-500">{plan.note}</span>
              </p>
 
              {/* flex-1 pushes the button down so all three buttons line up */}
              <ul className="mt-6 flex-1 space-y-2 text-lg text-stone-800">
                {plan.features.map((feature) => (
                  <li key={feature}>✓ {feature}</li>
                ))}
              </ul>
 
              <Link
                href={plan.href}
                className="mt-8 rounded-xl bg-black px-6 py-4 text-center text-lg font-bold text-white hover:bg-stone-800"
              >
                {plan.button}
              </Link>
            </div>
          </div>
        ))}
      </div>
 
      {/* Payment methods, shown once under all cards. Payment itself comes last */}
      <div className="mt-12 flex flex-wrap items-center justify-center gap-3 text-stone-600">
        <span className="mr-2">Secure online payment</span>
        {paymentMethods.map((method) => (
          <span
            key={method}
            className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700"
          >
            {method}
          </span>
        ))}
      </div>
    </section>
  );
}
 