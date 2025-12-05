"use client";

import { useState, useEffect } from "react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
          scrolled
            ? "bg-white/90 backdrop-blur-xl shadow-[0_1px_0_rgba(0,0,0,0.05)] py-4"
            : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-4 group cursor-pointer">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                scrolled 
                  ? "bg-[#0a0a0a]" 
                  : "bg-white/10 backdrop-blur-sm border border-white/20"
              }`}>
                <span className={`font-bold text-xl ${scrolled ? "text-white" : "text-white"}`}>T</span>
              </div>
              <div>
                <h1 className={`text-lg font-semibold tracking-[0.1em] transition-colors duration-500 ${
                  scrolled ? "text-[#0a0a0a]" : "text-white"
                }`}>
                  TUMMALA
                </h1>
                <p className={`text-[10px] tracking-[0.3em] transition-colors duration-500 ${
                  scrolled ? "text-neutral-500" : "text-white/60"
                }`}>
                  MOTORS
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-10">
              {["Inventory", "Sell", "Finance", "About"].map((link) => (
                <a
                  key={link}
                  href={link === "Inventory" ? "#inventory" : "#"}
                  className={`text-sm font-medium tracking-wide transition-all duration-300 hover:opacity-60 ${
                    scrolled ? "text-[#0a0a0a]" : "text-white"
                  }`}
                >
                  {link}
                </a>
              ))}
            </div>

            {/* Right Section */}
            <div className="hidden lg:flex items-center gap-4">
              <button className={`px-6 py-3 rounded-full text-sm font-medium tracking-wide transition-all duration-500 ${
                scrolled 
                  ? "bg-[#0a0a0a] text-white hover:bg-neutral-800" 
                  : "bg-white text-[#0a0a0a] hover:bg-neutral-100"
              }`}>
                Contact Us
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                scrolled 
                  ? "bg-neutral-100 text-[#0a0a0a]" 
                  : "bg-white/10 text-white backdrop-blur-sm"
              }`}
            >
              <div className="flex flex-col gap-1.5">
                <span className={`w-5 h-0.5 rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? "rotate-45 translate-y-2" : ""
                } ${scrolled ? "bg-[#0a0a0a]" : "bg-white"}`} />
                <span className={`w-5 h-0.5 rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? "opacity-0" : ""
                } ${scrolled ? "bg-[#0a0a0a]" : "bg-white"}`} />
                <span className={`w-5 h-0.5 rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? "-rotate-45 -translate-y-2" : ""
                } ${scrolled ? "bg-[#0a0a0a]" : "bg-white"}`} />
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-all duration-500 ${
          mobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
        <div
          className={`absolute right-0 top-0 h-full w-80 bg-white shadow-2xl transition-transform duration-500 ${
            mobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-8 pt-24">
            <div className="space-y-2">
              {["Inventory", "Sell", "Finance", "About"].map((link) => (
                <a
                  key={link}
                  href={link === "Inventory" ? "#inventory" : "#"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-4 text-lg font-medium text-[#0a0a0a] hover:bg-neutral-50 rounded-xl transition-all"
                >
                  {link}
                </a>
              ))}
            </div>
            <div className="mt-8 pt-8 border-t border-neutral-100">
              <button className="w-full bg-[#0a0a0a] text-white py-4 rounded-xl font-medium">
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
