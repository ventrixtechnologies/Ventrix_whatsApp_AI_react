import Navbar from "../../components/Home/Navbar";
import Hero from "../../components/Home/Hero";
import Options from "../../components/Home/Options";
import Solutions from "../../components/Home/Solutions";
import Process from "../../components/Home/Process";
import About from "../../components/Home/About";
import Pricing from "../../components/Home/Pricing";
import Cta from "../../components/Home/Cta";
import Footer from "../../components/Home/Footer";
function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <Options />
      <Solutions />
      <Process />
      <About />
      <Pricing />
      <Cta />
      <Footer />
    </>
  );
}

export default HomePage;
