"use client"; // NEW: the form now uses useState, so it runs in the browser
 
import { useState } from "react"; // NEW
import { api } from "@/lib/api"; // NEW
 
// Copy into your Faq component file (replaces it). Only the FORM part changed.
 
// Questions and answers live in an array, like the steps in HowItWorks.
// To add a question, just add one more { question, answer } item.
const faqs = [
  {
    question: "How do guests reply to the invitation?",
    answer:
      "They open your link and choose “Attending” or “Not attending”. They can also add a +1 and how many children are coming. You see every answer in your guest list right away.",
  },
  {
    question: "Can I change details after my website is ready?",
    answer:
      "Yes. Small changes to text, dates, times or the venue are always possible, and your guests always see the latest version through the same link.",
  },
  {
    question: "How long does a custom website take?",
    answer:
      "Usually one to two weeks, depending on your ideas. We send you drafts along the way, so you can give feedback before it goes live.",
  },
  {
    question: "Can guests bring a +1 or children?",
    answer:
      "Yes. You decide whether +1s and children are allowed, and guests add them when they reply, so your headcount and kids’ count are always correct.",
  },
  {
    question: "Do my guests need an account or an app?",
    answer:
      "No. Guests just open the link on their phone or computer and reply. No sign-up, no downloads.",
  },
  {
    question: "Which events can I make an invitation for?",
    answer:
      "Weddings, birthdays, baptisms and any other celebration where you want to know who is coming.",
  },
  {
    question: "How long does my invitation website stay online?",
    answer:
      "Until well after your celebration, so guests can still find the details and photos afterwards.",
  },
];
 
// Same classes for every input, kept in one variable (like linkLine in the navbar)
const field =
  "w-full border-b border-stone-500 bg-transparent py-3 text-lg text-[#fff8f2] placeholder:text-stone-500 focus:border-[#fff8f2] focus:outline-none";
 
export default function Faq() {
  // NEW: what's typed in the 3 fields, plus the sending state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
 
  // NEW: send the question to the API (POST /questions, no login needed)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // don't reload the page
    setError(null);
    setStatus("sending");
    try {
      await api("/questions", {
        method: "POST",
        body: JSON.stringify({ name, email, question }),
      });
      setStatus("sent");
      setName("");
      setEmail("");
      setQuestion("");
    } catch (err) {
      setError((err as Error).message);
      setStatus("idle");
    }
  }
 
  return (
    <section id="faq" className="bg-[#fff8f2] px-6 py-20 md:px-16 xl:px-32">
      <h2 className="text-5xl font-bold uppercase leading-none text-black xl:text-7xl">
        Questions?
      </h2>
 
      {/* 1 column on phones; 2 columns from lg up (questions wider than the form).
          Grid stretches both columns to the same height, so the dark panel
          always ends exactly where the last question ends. */}
      <div className="mt-12 grid gap-12 lg:grid-cols-[3fr_2fr] xl:mt-16 xl:gap-20">
        {/* LEFT: the questions */}
        <div className="border-t border-stone-300">
          {faqs.map((faq) => (
            <details key={faq.question} className="group border-b border-stone-300 py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-bold text-black xl:text-2xl">
                {faq.question}
                <span className="shrink-0 text-3xl font-normal transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 text-lg text-stone-700 xl:text-xl">{faq.answer}</p>
            </details>
          ))}
        </div>
 
        {/* RIGHT: the dark form panel. flex-col lets the text area grow to fill the height */}
        <form onSubmit={handleSubmit} className="flex flex-col bg-[#1c1917] p-8 text-[#fff8f2] xl:p-12">
          <h3 className="text-3xl font-bold xl:text-4xl">Ask your question</h3>
          <p className="mt-3 text-lg text-stone-300">
            Didn’t find an answer? We usually reply within a day.
          </p>
 
          <input type="text" name="name" placeholder="Your name" required
            value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-8`} />
          <input type="email" name="email" placeholder="Email" required
            value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-4`} />
          {/* flex-1: the text area takes all the leftover height, so the panel never looks empty */}
          <textarea
            name="question"
            placeholder="Your question…"
            required
            minLength={5}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className={`${field} mt-4 min-h-32 flex-1 resize-none`}
          />
 
          {/* NEW: messages after sending */}
          {error && <p className="mt-4 text-rose-300">{error}</p>}
          {status === "sent" && <p className="mt-4 text-green-300">Thank you! We’ll reply by email soon.</p>}
 
          {/* NEW: type="submit" (the default) → runs handleSubmit */}
          <button
            disabled={status === "sending"}
            className="mt-8 self-start rounded-xl bg-[#fff8f2] px-8 py-4 text-lg font-bold text-black hover:bg-white disabled:opacity-60"
          >
            {status === "sending" ? "Sending…" : "Send question"}
          </button>
        </form>
      </div>
    </section>
  );
}
 