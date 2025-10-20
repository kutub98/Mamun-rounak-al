"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

const slides = [
  {
    title: "Tailored Elegance",
    subtitle: "Your Style, Our Craft",
    description:
      "Premium custom-made clothing designed to fit your personality perfectly.",
    image: "/assets/abay1.avif",
    cta: "Shop Now",
  },
  {
    title: "Custom Creations",
    subtitle: "Express Yourself",
    description:
      "Outfits handcrafted to your exact measurements, casual or formal.",
    image: "/assets/abay2.jpg",
    cta: "Customize",
  },
  {
    title: "Luxury Fabrics",
    subtitle: "Feel the Difference",
    description:
      "Experience the finest fabrics and exceptional tailoring quality.",
    image: "/assets/abay3.jpg",
    cta: "Explore Collection",
  },
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);

  // Auto-slide every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-gradient-to-tr from-gray-700/80 via-gray-800/80 to-gray-900/80 w-full">
      <section className="relative w-full max-w-7xl mx-auto h-[320px] sm:h-[420px] md:h-[480px] overflow-hidden rounded-xl shadow-xl ">
        <AnimatePresence initial={false} mode="wait">
          {slides.map((slide, index) =>
            index === current ? (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.8 }}
                className="absolute top-0 left-0 w-full h-full flex flex-col md:flex-row items-center justify-between px-4 sm:px-8 md:px-16"
              >
                {/* Left Text Section */}
                <div className="md:w-1/2 z-20 relative flex flex-col justify-center items-center md:items-start h-full">
                  {/* Layered Background */}
                  <div className="absolute -inset-3 rounded-xl blur-xl z-0 bg-gradient-to-tr from-purple-700/25 via-pink-600/15 to-indigo-500/15"></div>

                  <div className="relative z-10 space-y-2 md:space-y-4 text-center md:text-left px-2 md:px-0">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#c4a149] drop-shadow-md leading-tight">
                      {slide.title}
                    </h2>
                    <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold text-gray-200 drop-shadow">
                      {slide.subtitle}
                    </h3>
                    <p className="text-gray-100 text-xs sm:text-sm md:text-base lg:text-lg max-w-sm drop-shadow leading-snug">
                      {slide.description}
                    </p>
                    <button className="mt-3 sm:mt-4 px-5 py-2 sm:px-6 sm:py-3 bg-[#c4a149] hover:scale-105 transform transition rounded-full font-semibold text-xs sm:text-sm md:text-base shadow-md">
                      {slide.cta}
                    </button>
                  </div>
                </div>

                {/* Right Image */}
                <div className="md:w-1/2 hidden md:block w-full h-[140px] sm:h-[220px] md:h-[400px] lg:h-[450px] relative z-10 rounded-xl overflow-hidden shadow-lg">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    className="object-cover object-center"
                    priority
                  />
                </div>
              </motion.div>
            ) : null
          )}
        </AnimatePresence>

        {/* Indicators */}
        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 sm:space-x-3 z-30">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-all ${
                idx === current ? "bg-white scale-125" : "bg-gray-500/50"
              }`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
