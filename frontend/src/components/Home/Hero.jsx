import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { page, btnLg, primary } from "./shared";

// Both files go in the public folder
const DESKTOP_VIDEO = "/Ventrixai-desktop-video.mp4";
const MOBILE_VIDEO = "/Ventrixai-mobile-video.mp4";
const MOBILE_QUERY = "(max-width: 759px)";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isMobile;
}

function Hero() {
  const videoSrc = useIsMobile() ? MOBILE_VIDEO : DESKTOP_VIDEO;

  return (
    <section id="home" className={page}>
      {/* Full screen video: screen height minus the 76px navbar */}
      <div className="relative h-[calc(100vh-76px)] w-full overflow-hidden bg-[#1b2a3a] supports-[height:100svh]:h-[calc(100svh-76px)]">
        <video
          key={videoSrc}
          src={videoSrc}
          className="block h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          aria-label="Ventrix AI chatbot replying to WhatsApp messages"
        />

        {/* Buttons over the video */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col justify-center gap-3 bg-gradient-to-t from-black/60 to-transparent px-5 pb-8 pt-16 min-[760px]:flex-row">
          <Link className={`${btnLg} ${primary}`} to="/signup">
            <i className="fas fa-rocket" /> Get Started Now
          </Link>
          <a
            className={`${btnLg} !border-[#226db4] bg-white text-[#010304] hover:bg-[#eaf3fb]`}
            href="#process"
          >
            <i className="fas fa-play" /> See How It Works
          </a>
        </div>
      </div>
    </section>
  );
}

export default Hero;
