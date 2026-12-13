
import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Trophy,
} from "lucide-react";

const slides = [
  {
    image: "/hero/stadium-1.jfif",
    alt: "Beautiful cricket stadium",
    position: "center",
  },
  {
    image: "/hero/ground-2.jfif",
    alt: "Cricket ground aerial view",
    position: "center",
  },
  {
    image: "/hero/ball-3.jfif",
    alt: "Cricket ball under stadium lights",
    position: "center",
  },
  {
    image: "/hero/wickets-4.jfif",
    alt: "Cricket ball hitting wickets",
    position: "center",
  },
];

export default function HeroSection({
  onRegister,
  onStatus,
}) {
  const [activeSlide, setActiveSlide] = useState(0);

  // Automatic slider
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5500);

    return () => clearInterval(interval);
  }, []);

  const previousSlide = () => {
    setActiveSlide((current) =>
      (current - 1 + slides.length) % slides.length
    );
  };

  const nextSlide = () => {
    setActiveSlide((current) =>
      (current + 1) % slides.length
    );
  };

  return (
    <section className="relative isolate flex min-h-[680px] items-center overflow-hidden bg-[#08291F] text-white sm:min-h-[700px]">

      {/* Background slider */}
      <div className="absolute inset-0 -z-20">
        {slides.map((slide, index) => (
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-in-out ${
              activeSlide === index
                ? "scale-100 opacity-100"
                : "scale-105 opacity-0"
            }`}
            style={{
              objectPosition: slide.position,
              transitionProperty: "opacity, transform",
              transitionDuration: "1200ms, 6000ms",
            }}
            loading={index === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>

      {/* Dark overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#041C14]/95 via-[#06291E]/75 to-[#06291E]/25" />

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#041C14]/60 via-transparent to-[#041C14]/20" />

      {/* Main content */}
      <div className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:px-12">

        <div className="max-w-4xl">

          {/* Eyebrow */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-black/20 px-4 py-2 backdrop-blur-md">
            <Trophy size={16} className="text-amber-400" />

            <span className="text-xs font-semibold tracking-wider text-amber-300 sm:text-sm">
              নতুন তারকাদের ক্রিকেট আসর
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-6xl md:text-7xl lg:text-[88px]">
            PPL Season -12 Tournament{" "}
            <span className="text-amber-400">
            Registration From
            </span>

            <span className="mt-2 block text-4xl leading-tight text-white sm:text-6xl md:text-7xl lg:text-[86px]">
              খেলা হবে জমজমাট!
            </span>
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-xl text-sm leading-8 text-white/85 sm:text-base md:text-lg">
            মাঠে নামার সময় এখনই। PPL Season 12 ক্রিকেট
            টুর্নামেন্টে অনলাইন রেজিস্ট্রেশন শুরু- Last date 20 December 2026  Are You Ready To Play?
          </p>

          {/* Buttons */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">

            <button
              type="button"
              onClick={onRegister}
              className="inline-flex min-h-13 items-center justify-center gap-3 rounded-xl bg-amber-400 px-7 py-4 font-bold text-[#10271D] shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
            >
              রেজিস্ট্রেশন করো 
              <ArrowRight size={19} />
            </button>

            <button
              type="button"
              onClick={onStatus}
              className="inline-flex min-h-13 items-center justify-center rounded-xl border border-white/50 bg-white/10 px-7 py-4 font-bold text-white backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#10271D]"
            >
              আবেদন দেখো
            </button>

          </div>

          {/* Statistics */}
          <div className="mt-14 flex flex-wrap gap-x-10 gap-y-6 sm:gap-x-16">

            <div>
              <strong className="block text-2xl font-extrabold sm:text-3xl">
                12
              </strong>
              <span className="mt-1 block text-[10px] tracking-[2px] text-white/65">
                SEASON
              </span>
            </div>

            <div>
              <strong className="block text-2xl font-extrabold sm:text-3xl">
                05
              </strong>
              <span className="mt-1 block text-[10px] tracking-[2px] text-white/65">
                PLAYER ROLES
              </span>
            </div>

            <div>
              <strong className="block text-2xl font-extrabold sm:text-3xl">
                100%
              </strong>
              <span className="mt-1 block text-[10px] tracking-[2px] text-white/65">
                ONLINE REGISTRATION
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* Slider controls */}
      <div className="absolute bottom-6 right-5 z-10 flex items-center gap-3 sm:bottom-9 sm:right-10">

        <button
          type="button"
          onClick={previousSlide}
          aria-label="Previous slide"
          className="grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-black/30 text-white backdrop-blur-md transition hover:bg-amber-400 hover:text-black"
        >
          <ChevronLeft size={21} />
        </button>

        <div className="flex items-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={activeSlide === index ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeSlide === index
                  ? "w-8 bg-amber-400"
                  : "w-2 bg-white/60 hover:bg-white"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-black/30 text-white backdrop-blur-md transition hover:bg-amber-400 hover:text-black"
        >
          <ChevronRight size={21} />
        </button>

      </div>

    </section>
  );
}
