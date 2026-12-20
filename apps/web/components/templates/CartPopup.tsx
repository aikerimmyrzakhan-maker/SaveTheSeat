"use client"; // has onClick, so it runs in the browser
 
// Copy into apps/web/components/templates/CartPopup.tsx  (new file)
//
// The small "Added to your cart" popup from design-ideas/add-to-cart-popup.png
//
// It gets 3 things from TemplatesContent (its "props"):
//   template → which template was just added (name, price, picture)
//   image    → the card photo, or undefined if this template has none
//   onClose  → a function to call when the popup should disappear
//
// The popup does NOT decide when to show itself. TemplatesContent decides:
// if it has a template to show → it renders <CartPopup />, otherwise it doesn't.
 
import Link from "next/link";
 
type Props = {
  template: { name: string; category: string; price_cents: number; bg: string };
  image?: string;
  onClose: () => void;
};
 
export default function CartPopup({ template, image, onClose }: Props) {
  return (
    <div
      // fixed = stays in place even when you scroll
      // PHONE: bottom of the screen, 16px from each side (bottom-4 inset-x-4)
      // DESKTOP (md:): top right, under the navbar, 400px wide
      className="cart-popup fixed inset-x-4 bottom-4 z-50 rounded-2xl border border-stone-200 bg-white p-5 shadow-xl shadow-black/5 md:inset-x-auto md:top-24 md:right-6 md:bottom-auto md:w-[400px]"
    >
      {/* TOP ROW: ✓ ADDED TO YOUR CART ........ × */}
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2.5 font-bold uppercase text-black">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-sm text-white">✓</span>
          Added to your cart
        </p>
        <button onClick={onClose} aria-label="Close" className="text-2xl leading-none text-stone-500 hover:text-black">
          ×
        </button>
      </div>
 
      {/* THE TEMPLATE: little picture, name, price, on a cream box */}
      <div className="mt-4 flex items-center gap-4 rounded-xl bg-[#fff8f2] p-3">
        <div
          className="h-[70px] w-14 shrink-0 bg-cover bg-center"
          // photo if there is one, otherwise the template's own colour
          style={{ backgroundColor: template.bg, backgroundImage: image ? `url(${image})` : undefined }}
        />
        <div>
          <p className="font-bold uppercase text-black">{template.name}</p>
          <p className="text-sm text-stone-500">{template.category} template</p>
        </div>
        <span className="ml-auto text-lg font-bold text-black">€{Math.round(template.price_cents / 100)}</span>
      </div>
 
      {/* TWO BUTTONS */}
      <div className="mt-4 flex gap-2.5">
        <button
          onClick={onClose}
          className="flex-1 rounded-xl border border-stone-300 py-3 text-sm font-bold text-black hover:border-black"
        >
          Keep browsing
        </button>
        {/* Your cart lives on the profile page, in the part with id="cart" */}
        <Link
          href="/profile#cart"
          className="flex-1 rounded-xl bg-black py-3 text-center text-sm font-bold text-white hover:bg-stone-800"
        >
          Go to your cart →
        </Link>
      </div>
 
      {/* THIN LINE that runs out in 5 seconds (the animation is in globals.css).
          When the animation ends, the browser fires onAnimationEnd → we close the popup.
          So we don't need setTimeout at all! */}
      <div className="mt-4 h-[3px] overflow-hidden rounded-full bg-stone-200">
        <div className="cart-popup-timer h-full bg-black" onAnimationEnd={onClose} />
      </div>
    </div>
  );
}
 