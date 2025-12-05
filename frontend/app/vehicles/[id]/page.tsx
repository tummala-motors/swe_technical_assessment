"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface Vehicle {
  "Vehicle ID": string;
  VIN: string;
  Make: string;
  Model: string;
  Year: number;
  Price: number;
  Mileage: number;
  "Exterior Color": string;
  "Interior Color": string;
  Transmission: string;
  "Fuel Type": string;
  Trim: string;
  Condition: string;
  PhotoURLs: string;
  WebAdDescription: string;
  Equipments: string;
  i1: string;
}

// Scroll-triggered animation hook
function useScrollReveal(direction: "up" | "down" | "left" | "right" | "scale" = "up") {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const getTransform = () => {
    if (isVisible) return "translate(0, 0) scale(1)";
    switch (direction) {
      case "up": return "translateY(60px)";
      case "down": return "translateY(-60px)";
      case "left": return "translateX(60px)";
      case "right": return "translateX(-60px)";
      case "scale": return "scale(0.95)";
      default: return "translateY(60px)";
    }
  };

  return { ref, isVisible, transform: getTransform() };
}

// Animated Section
function AnimatedSection({ 
  children, 
  delay = 0, 
  direction = "up" as "up" | "down" | "left" | "right" | "scale",
  className = "" 
}: { 
  children: React.ReactNode; 
  delay?: number; 
  direction?: "up" | "down" | "left" | "right" | "scale";
  className?: string;
}) {
  const { ref, isVisible, transform } = useScrollReveal(direction);
  
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform,
        transition: `all 1s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// Image Gallery Viewer (replaces 360 spin with smooth gallery navigation)
function GalleryViewer({ images, vehicleName }: { images: string[]; vehicleName: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play slideshow
  useEffect(() => {
    if (isPlaying && images.length > 1) {
      playIntervalRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % images.length);
      }, 2000);
    } else {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    }
    return () => { if (playIntervalRef.current) clearInterval(playIntervalRef.current); };
  }, [isPlaying, images.length]);

  const goNext = () => setCurrentIndex(prev => (prev + 1) % images.length);
  const goPrev = () => setCurrentIndex(prev => (prev - 1 + images.length) % images.length);

  // Touch/Swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
    setIsPlaying(false);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext();
      else goPrev();
    }
    setTouchStart(null);
  };

  if (images.length === 0) return null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-neutral-900">
      {/* Images with smooth transition */}
      <div className="relative w-full h-full">
        {images.map((img, index) => (
          <img
            key={index}
            src={img}
            alt={`${vehicleName} - View ${index + 1}`}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
              index === currentIndex 
                ? "opacity-100 scale-100" 
                : "opacity-0 scale-105"
            }`}
            draggable={false}
          />
        ))}
      </div>

      {/* Touch area for swipe */}
      <div 
        className="absolute inset-0 z-10"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      />
      
      {/* Navigation Arrows */}
      <button
        onClick={goPrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#0a0a0a] transition-all duration-300"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={goNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#0a0a0a] transition-all duration-300"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
        <div className="flex items-center justify-between">
          {/* Image dots */}
          <div className="flex items-center gap-2">
            {images.slice(0, 10).map((_, index) => (
              <button
                key={index}
                onClick={() => { setCurrentIndex(index); setIsPlaying(false); }}
                className={`transition-all duration-300 rounded-full ${
                  index === currentIndex 
                    ? "w-8 h-2 bg-white" 
                    : "w-2 h-2 bg-white/40 hover:bg-white/60"
                }`}
              />
            ))}
            {images.length > 10 && (
              <span className="text-white/60 text-sm ml-2">+{images.length - 10}</span>
            )}
          </div>

          {/* Counter & Play button */}
          <div className="flex items-center gap-4">
            <span className="text-white/60 text-sm font-medium">
              {currentIndex + 1} / {images.length}
            </span>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                isPlaying 
                  ? "bg-white text-[#0a0a0a]" 
                  : "bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20"
              }`}
            >
              {isPlaying ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Swipe hint (shown briefly) */}
      <div className="absolute top-6 left-6 z-20 bg-white/10 backdrop-blur-md text-white px-4 py-2 rounded-full flex items-center gap-2 border border-white/20">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span className="text-sm font-medium">Gallery View</span>
      </div>
    </div>
  );
}

export default function VehicleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [viewMode, setViewMode] = useState<"gallery" | "360">("gallery");
  const [pageLoaded, setPageLoaded] = useState(false);

  useEffect(() => {
    fetchVehicle();
    setTimeout(() => setPageLoaded(true), 100);
  }, [params.id]);

  const fetchVehicle = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://127.0.0.1:5000/api/vehicles");
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      const found = data.find((v: Vehicle) => v["Vehicle ID"] === params.id || v.VIN === params.id);
      setVehicle(found || null);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
  const formatMileage = (mileage: number) => new Intl.NumberFormat("en-US").format(mileage);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 border border-white/20 rounded-full" />
            <div className="absolute inset-0 w-16 h-16 border-t border-white rounded-full animate-spin" />
          </div>
          <p className="text-white/40 text-sm tracking-[0.3em] uppercase">Loading</p>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-light text-white mb-4">Vehicle Not Found</h1>
          <Link href="/" className="text-white/60 hover:text-white transition-colors">← Back to Inventory</Link>
        </div>
      </div>
    );
  }

  const images = vehicle.PhotoURLs?.split(",").map(url => url.trim()).filter(url => url) || [];
  const mainImage = images[selectedImage] || vehicle.i1 || "";
  const equipmentList = vehicle.Equipments?.split(",").map(e => e.trim()).filter(e => e) || [];

  return (
    <div className="min-h-screen bg-white text-[#0a0a0a] overflow-x-hidden">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-1000 ${pageLoaded ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"}`}>
        <div className="bg-white/90 backdrop-blur-xl border-b border-neutral-100">
          <div className="max-w-[1800px] mx-auto px-8 py-5 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-4 group">
              <div className="w-12 h-12 bg-[#0a0a0a] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-[#0a0a0a] font-semibold tracking-[0.1em]">TUMMALA</p>
                <p className="text-neutral-400 text-xs tracking-[0.2em]">MOTORS</p>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-neutral-500 hover:text-[#0a0a0a] transition-colors">Inventory</Link>
              <span className="w-1 h-1 bg-neutral-300 rounded-full" />
              <span className="text-[#0a0a0a] font-medium">{vehicle.Make} {vehicle.Model}</span>
            </div>

            <button onClick={() => router.back()} className="w-12 h-12 rounded-2xl bg-neutral-100 flex items-center justify-center hover:bg-[#0a0a0a] hover:text-white transition-all duration-500 group">
              <svg className="w-5 h-5 transition-transform group-hover:rotate-90 duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 min-h-screen flex flex-col lg:flex-row">
        {/* Main Image */}
        <div className="flex-1 relative h-[60vh] lg:h-auto lg:sticky lg:top-24 lg:self-start overflow-hidden">
          <div className="h-full lg:h-[calc(100vh-6rem)]">
            <div className="w-full h-full" style={{ opacity: pageLoaded ? 1 : 0, transform: pageLoaded ? "scale(1)" : "scale(1.1)", transition: "all 1.5s cubic-bezier(0.16, 1, 0.3, 1) 300ms" }}>
              {viewMode === "360" ? (
                <GalleryViewer images={images} vehicleName={`${vehicle.Year} ${vehicle.Make} ${vehicle.Model}`} />
              ) : (
                <img src={mainImage} alt={`${vehicle.Year} ${vehicle.Make} ${vehicle.Model}`} className="w-full h-full object-cover" />
              )}
            </div>
            
            {viewMode === "gallery" && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                
                <div className="absolute bottom-0 left-0 right-0 p-8 lg:p-12">
                  <div className="flex items-center gap-3 mb-4" style={{ opacity: pageLoaded ? 1 : 0, transform: pageLoaded ? "translateY(0)" : "translateY(30px)", transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1) 600ms" }}>
                    <span className="bg-white/20 backdrop-blur-md text-white text-xs font-medium px-4 py-2 rounded-full border border-white/10 tracking-wider">
                      {vehicle.Condition || "PRE-OWNED"}
                    </span>
                  </div>
                  
                  <h1 className="text-4xl lg:text-6xl xl:text-7xl font-light text-white mb-3" style={{ opacity: pageLoaded ? 1 : 0, transform: pageLoaded ? "translateY(0)" : "translateY(40px)", transition: "all 1.2s cubic-bezier(0.16, 1, 0.3, 1) 700ms" }}>
                    {vehicle.Year} <span className="font-semibold">{vehicle.Make}</span> {vehicle.Model}
                  </h1>
                  
                  <p className="text-white/60 text-lg" style={{ opacity: pageLoaded ? 1 : 0, transform: pageLoaded ? "translateY(0)" : "translateY(30px)", transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1) 800ms" }}>
                    {vehicle.Trim}
                  </p>
                </div>

                {images.length > 1 && (
                  <div className="absolute bottom-8 right-8 flex items-center gap-3" style={{ opacity: pageLoaded ? 1 : 0, transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1) 900ms" }}>
                    <button onClick={() => setSelectedImage(prev => prev === 0 ? images.length - 1 : prev - 1)} className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-white hover:text-[#0a0a0a] text-white transition-all duration-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button onClick={() => setSelectedImage(prev => prev === images.length - 1 ? 0 : prev + 1)} className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-white hover:text-[#0a0a0a] text-white transition-all duration-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    <span className="text-white/50 text-sm ml-3 tracking-wider">{String(selectedImage + 1).padStart(2, "0")} — {String(images.length).padStart(2, "0")}</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-[400px] xl:w-[440px] bg-neutral-50 p-6 lg:p-8 lg:h-[calc(100vh-6rem)] lg:overflow-y-auto lg:sticky lg:top-24">
          {/* View Toggle */}
          <AnimatedSection delay={200} direction="right">
            <div className="bg-white rounded-2xl p-1.5 flex shadow-sm mb-8">
              <button onClick={() => setViewMode("gallery")} className={`flex-1 py-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-500 ${viewMode === "gallery" ? "bg-[#0a0a0a] text-white" : "text-neutral-400 hover:text-[#0a0a0a]"}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Gallery
              </button>
              <button onClick={() => setViewMode("360")} className={`flex-1 py-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-500 ${viewMode === "360" ? "bg-[#0a0a0a] text-white" : "text-neutral-400 hover:text-[#0a0a0a]"}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Slideshow
              </button>
            </div>
          </AnimatedSection>

          {/* Gallery Grid */}
          <AnimatedSection delay={300} direction="up">
            <div className="grid grid-cols-2 gap-3 mb-8">
              {images.slice(0, 6).map((img, index) => (
                <button key={index} onClick={() => { setSelectedImage(index); setViewMode("gallery"); }} className={`relative aspect-[4/3] rounded-xl overflow-hidden transition-all duration-500 ${selectedImage === index && viewMode === "gallery" ? "ring-2 ring-[#0a0a0a] shadow-xl" : "opacity-60 hover:opacity-100"}`}>
                  <img src={img} alt={`View ${index + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </AnimatedSection>

          {/* Price */}
          <AnimatedSection delay={400} direction="scale">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-neutral-100 mb-6">
              <p className="text-neutral-400 text-sm tracking-wider mb-2">PRICE</p>
              <p className="text-4xl font-light text-[#0a0a0a]">{formatPrice(vehicle.Price)}</p>
            </div>
          </AnimatedSection>

          {/* CTA */}
          <AnimatedSection delay={500} direction="up">
            <div className="space-y-3">
              <button className="w-full bg-[#0a0a0a] text-white py-5 rounded-2xl font-medium tracking-wide hover:bg-neutral-800 transition-all duration-500 flex items-center justify-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Schedule Test Drive
              </button>
              <button className="w-full bg-white border border-neutral-200 text-[#0a0a0a] py-5 rounded-2xl font-medium tracking-wide hover:bg-neutral-50 transition-all duration-500 flex items-center justify-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Call (555) 123-4567
              </button>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Divider */}
      <div className="h-px bg-neutral-200" />

      {/* Details Section */}
      <section className="py-24 lg:py-32 bg-neutral-50">
        <div className="max-w-5xl mx-auto px-6 lg:px-8">
          {/* Header */}
          <AnimatedSection direction="down" className="text-center mb-20">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="w-12 h-px bg-[#0a0a0a]" />
              <span className="text-neutral-500 text-sm tracking-[0.2em] uppercase">Details</span>
              <span className="w-12 h-px bg-[#0a0a0a]" />
            </div>
            <h2 className="text-4xl lg:text-5xl font-light text-[#0a0a0a]">
              Specifications
            </h2>
          </AnimatedSection>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
            {[
              { label: "Year", value: vehicle.Year },
              { label: "Mileage", value: `${formatMileage(vehicle.Mileage)} mi` },
              { label: "Transmission", value: vehicle.Transmission },
              { label: "Fuel Type", value: vehicle["Fuel Type"] },
              { label: "Exterior", value: vehicle["Exterior Color"] },
              { label: "Interior", value: vehicle["Interior Color"] },
              { label: "Condition", value: vehicle.Condition },
              { label: "VIN", value: vehicle.VIN?.slice(-8) },
            ].map((spec, i) => (
              <AnimatedSection key={i} delay={i * 80} direction="up">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100 hover:shadow-md hover:-translate-y-1 transition-all duration-500">
                  <p className="text-neutral-400 text-xs tracking-[0.15em] uppercase mb-2">{spec.label}</p>
                  <p className="text-[#0a0a0a] text-lg font-medium">{spec.value || "N/A"}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>

          {/* Description */}
          <AnimatedSection delay={200} direction="up">
            <div className="bg-white rounded-3xl p-10 shadow-sm border border-neutral-100 mb-12">
              <h3 className="text-2xl font-light text-[#0a0a0a] mb-6 flex items-center gap-4">
                <span className="w-1 h-8 bg-[#0a0a0a] rounded-full" />
                About This Vehicle
              </h3>
              <p className="text-neutral-600 text-lg leading-relaxed">
                {vehicle.WebAdDescription || `Experience the ${vehicle.Year} ${vehicle.Make} ${vehicle.Model}. This exceptional vehicle combines performance, style, and reliability.`}
              </p>
            </div>
          </AnimatedSection>

          {/* Features */}
          {equipmentList.length > 0 && (
            <AnimatedSection delay={300} direction="up">
              <div className="bg-white rounded-3xl p-10 shadow-sm border border-neutral-100">
                <h3 className="text-2xl font-light text-[#0a0a0a] mb-8 flex items-center gap-4">
                  <span className="w-1 h-8 bg-[#0a0a0a] rounded-full" />
                  Features
                  <span className="ml-auto text-neutral-400 text-sm">{equipmentList.length} items</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {equipmentList.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 transition-colors">
                      <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-neutral-700 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </AnimatedSection>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-[#0a0a0a]">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <AnimatedSection direction="scale">
            <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-8">
              <span className="text-4xl font-bold text-white">T</span>
            </div>
          </AnimatedSection>
          
          <AnimatedSection delay={100} direction="up">
            <p className="text-white/40 text-sm tracking-[0.3em] mb-4">TUMMALA MOTORS</p>
          </AnimatedSection>
          
          <AnimatedSection delay={200} direction="up">
            <h2 className="text-4xl lg:text-5xl font-light text-white mb-6">Ready to Drive?</h2>
          </AnimatedSection>
          
          <AnimatedSection delay={300} direction="up">
            <p className="text-white/50 text-lg mb-10">Schedule a test drive today</p>
          </AnimatedSection>
          
          <AnimatedSection delay={400} direction="up">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-[#0a0a0a] px-10 py-5 rounded-full font-medium tracking-wide hover:bg-neutral-100 transition-all duration-500">
                Book Appointment
              </button>
              <button className="bg-white/10 text-white border border-white/20 px-10 py-5 rounded-full font-medium tracking-wide hover:bg-white/20 transition-all duration-500">
                Call Now
              </button>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Footer */}
      <section className="bg-white py-12">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <Link href="/" className="inline-flex items-center gap-3 text-neutral-400 hover:text-[#0a0a0a] font-medium group transition-all duration-500">
            <svg className="w-5 h-5 group-hover:-translate-x-2 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Inventory
          </Link>
        </div>
      </section>
    </div>
  );
}
