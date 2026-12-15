import AboutUsNavbar from "@/components/aboutUs/AboutUsNavbar";
import AboutContent from "@/components/aboutUs/AboutContent";
import Footer from "@/components/aboutUs/Footer";

export default function AboutUs() {
    return (
        <>
            <AboutUsNavbar /> 
            <main>
                <AboutContent />
                <Footer />
            </main> 
        </>
    );
}
