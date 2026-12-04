import Navbar from "@/components/home/Navbar";
import Hero from "@/components/home/Hero";
import ReadyTemplate from "@/components/home/ReadyTemplate";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero/>
        <ReadyTemplate/>
      </main>
      
    </>
  );
}