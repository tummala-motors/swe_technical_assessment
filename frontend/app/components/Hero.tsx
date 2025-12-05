"use client";

import { useState, useEffect } from "react";

const heroImages = [
  {
    url: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1920&q=80",
    title: "Luxury Performance",
  },
  {
    url: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1920&q=80",
    title: "Timeless Elegance",
  },
  {
    url: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920&q=80",
    title: "Pure Excitement",
  },
  {
    url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1920&q=80",
    title: "Modern Classic",
  },
  {
    url: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1920&q=80",
    title: "Executive Style",
  },
  {
    url: "https://images.unsplash.com/photo-1616422285623-13ff0162193c?w=1920&q=80",
    title: "Bold Statement",
  },
];

export default function Hero() {
  const [currentImage, setCurrentImage] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsLoaded(true), 100);
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentImage((prev) => (prev + 1) % heroImages.length);
        setIsTransitioning(false);
      }, 500);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const scrollToInventory = () => {
    document.getElementById("inventory")?.scrollIntoView({ behavior: "smooth" });
  };

  const goToSlide = (index: number) => {
    if (index !== currentImage) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentImage(index);
        setIsTransitioning(false);
      }, 300);
    }
  };

  return (
    <section className="relative h-screen min-h-[800px] overflow-hidden bg-[#0a0a0a]">
      {/* Background Images with Parallax Ken Burns Effect */}
      {heroImages.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-[1500ms] ease-out ${
            index === currentImage 
              ? isTransitioning ? "opacity-0 scale-110" : "opacity-100" 
              : "opacity-0"
          }`}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${image.url})`,
              transform: index === currentImage ? "scale(1.15)" : "scale(1)",
              transition: "transform 8s ease-out",
            }}
          />
        </div>
      ))}

      {/* Multi-layer Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />

      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* Floating Decorative Elements */}
      <div className={`absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-white/5 blur-3xl transition-all duration-[3000ms] ${isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-50"}`} />
      <div className={`absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-white/5 blur-3xl transition-all duration-[3000ms] delay-500 ${isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-50"}`} />

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
          <div className="max-w-3xl">
            {/* Animated Tag */}
            <div 
              className={`inline-flex items-center gap-3 mb-8 transition-all duration-1000 ${
                isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "200ms" }}
            >
              <span className="w-12 h-px bg-white/40" />
              <span className="text-white/60 text-sm tracking-[0.3em] uppercase">Premium Pre-Owned</span>
              <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            </div>

            {/* Main Heading with Character Animation */}
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-light text-white leading-[0.9] mb-8">
              <span 
                className={`block overflow-hidden transition-all duration-1000 ${
                  isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: "300ms" }}
              >
                <span className="inline-block">Find Your</span>
              </span>
              <span 
                className={`block font-semibold mt-2 overflow-hidden transition-all duration-1000 ${
                  isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: "500ms" }}
              >
                <span className="inline-block bg-gradient-to-r from-white via-white to-neutral-400 bg-clip-text text-transparent">
                  Perfect Drive
                </span>
              </span>
            </h1>

            {/* Animated Current Slide Title */}
            <div 
              className={`mb-8 overflow-hidden transition-all duration-700 ${
                isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "600ms" }}
            >
              <p className={`text-2xl sm:text-3xl font-light text-white/40 transition-all duration-500 ${isTransitioning ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`}>
                {heroImages[currentImage].title}
              </p>
            </div>

            {/* Subtitle */}
            <p 
              className={`text-lg sm:text-xl text-white/50 mb-12 max-w-lg leading-relaxed transition-all duration-1000 ${
                isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "700ms" }}
            >
              Curated collection of premium vehicles. Every car tells a story. Find yours.
            </p>

            {/* Stats Row with Animated Counters */}
            <div 
              className={`flex gap-12 mb-12 transition-all duration-1000 ${
                isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "800ms" }}
            >
              {[
                { value: "500+", label: "Vehicles" },
                { value: "4.9", label: "Rating" },
                { value: "100%", label: "Inspected" },
              ].map((stat, i) => (
                <div key={i} className="text-center group cursor-default">
                  <p className="text-3xl sm:text-4xl font-light text-white mb-1 transition-transform duration-300 group-hover:scale-110">{stat.value}</p>
                  <p className="text-white/40 text-sm tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* CTA Buttons with Hover Effects */}
            <div 
              className={`flex flex-wrap gap-4 transition-all duration-1000 ${
                isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "900ms" }}
            >
              <button
                onClick={scrollToInventory}
                className="group relative bg-white text-[#0a0a0a] px-10 py-5 rounded-full font-medium tracking-wide overflow-hidden transition-all duration-500 hover:shadow-[0_0_40px_rgba(255,255,255,0.3)]"
              >
                <span className="relative z-10 flex items-center gap-3">
                  Browse Collection
                  <svg className="w-5 h-5 transition-transform duration-500 group-hover:translate-x-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
                <div className="absolute inset-0 bg-neutral-100 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              </button>
              <button className="group px-10 py-5 rounded-full font-medium tracking-wide border border-white/20 text-white transition-all duration-500 hover:bg-white/10 hover:border-white/40 flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all duration-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </span>
                Get in Touch
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator with Animation */}
      <div 
        className={`absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 transition-all duration-1000 ${
          isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
        style={{ transitionDelay: "1100ms" }}
      >
        <span className="text-white/40 text-xs tracking-[0.3em] uppercase">Scroll</span>
        <div className="w-6 h-10 border border-white/30 rounded-full flex justify-center p-2">
          <div className="w-1 h-2 bg-white/60 rounded-full animate-bounce" />
        </div>
      </div>

      {/* Image Navigation - Right Side */}
      <div 
        className={`absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 transition-all duration-1000 ${
          isLoaded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
        }`}
        style={{ transitionDelay: "1000ms" }}
      >
        {heroImages.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`group relative transition-all duration-500 ${
              index === currentImage ? "h-16" : "h-3"
            }`}
          >
            <div className={`w-1 h-full rounded-full transition-all duration-500 ${
              index === currentImage
                ? "bg-white"
                : "bg-white/20 group-hover:bg-white/40"
            }`} />
            {index === currentImage && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 text-xs tracking-wider whitespace-nowrap">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Bottom Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
        <div 
          className="h-full bg-white transition-all duration-300"
          style={{ 
            width: `${((currentImage + 1) / heroImages.length) * 100}%`,
          }}
        />
      </div>

    </section>
  );
}
