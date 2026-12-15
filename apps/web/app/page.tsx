import Navbar from "@/components/home/Navbar";
import Hero from "@/components/home/Hero";
import ReadyTemplate from "@/components/home/ReadyTemplate";
import MakeLink from "@/components/home/MakeLink";
import OrderWebsite from "@/components/home/OrderWebsite";
import HowItWorks from "@/components/home/HowItWorks";
import Faq from "@/components/home/Faq";
import Footer from "@/components/home/Footer";


export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero/>
        <ReadyTemplate/>
        <MakeLink/>
        <OrderWebsite/>
        <HowItWorks/>
        <Faq/>
        <Footer/>
      </main>
      
    </>
  );
}