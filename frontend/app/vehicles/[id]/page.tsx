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
  Equipments?: string;
  Equipment?: string; // Fallback field name
  Category?: string;
  "Body Style"?: string;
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

// Features Slideshow - Auto-playing slideshow for features section
function FeaturesSlideshow({ images, vehicleName }: { images: string[]; vehicleName: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying || images.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, images.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    // Resume auto-play after 5 seconds
    setTimeout(() => setIsAutoPlaying(true), 5000);
  };

  const goNext = () => goToSlide((currentIndex + 1) % images.length);
  const goPrev = () => goToSlide((currentIndex - 1 + images.length) % images.length);

  if (images.length === 0) return null;

  return (
    <div className="relative rounded-3xl overflow-hidden bg-neutral-800">
      {/* Main Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {images.map((img, index) => (
          <img
            key={index}
            src={img}
            alt={`${vehicleName} - Image ${index + 1}`}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-out ${
              index === currentIndex 
                ? "opacity-100 scale-100" 
                : "opacity-0 scale-110"
            }`}
          />
        ))}
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={goPrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#0a0a0a] transition-all duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={goNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#0a0a0a] transition-all duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Bottom Info Bar */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-end justify-between">
            {/* Progress Dots */}
            <div className="flex items-center gap-2">
              {images.slice(0, 6).map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    index === currentIndex 
                      ? "w-8 bg-white" 
                      : "w-1.5 bg-white/40 hover:bg-white/60"
                  }`}
                />
              ))}
              {images.length > 6 && (
                <span className="text-white/50 text-xs ml-2">+{images.length - 6}</span>
              )}
            </div>

            {/* Counter */}
            <div className="text-right">
              <p className="text-white/50 text-xs tracking-wider mb-1">IMAGE</p>
              <p className="text-white text-lg font-light">
                {String(currentIndex + 1).padStart(2, "0")}
                <span className="text-white/30 mx-1">/</span>
                {String(images.length).padStart(2, "0")}
              </p>
            </div>
          </div>
        </div>

      </div>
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
  const [similarVehicles, setSimilarVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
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
      
      // Get similar vehicles based on relevance scoring
      if (found) {
        const scoredVehicles = data
          .filter((v: Vehicle) => 
            v["Vehicle ID"] !== found["Vehicle ID"] && 
            v.VIN !== found.VIN
          )
          .map((v: Vehicle) => {
            let score = 0;
            // Same make gets highest priority
            if (v.Make === found.Make) score += 100;
            // Same model gets extra points
            if (v.Model === found.Model) score += 50;
            // Same category (SUV, Sedan, Truck, etc.)
            if (v.Category && found.Category && v.Category === found.Category) score += 40;
            // Same body style
            if (v["Body Style"] && found["Body Style"] && v["Body Style"] === found["Body Style"]) score += 30;
            // Similar price range (within $15k)
            if (Math.abs(v.Price - found.Price) < 15000) score += 20;
            // Similar year (within 3 years)
            if (Math.abs(v.Year - found.Year) <= 3) score += 10;
            // Same condition
            if (v.Condition === found.Condition) score += 5;
            return { vehicle: v, score };
          })
          .filter(item => item.score > 0) // Only include vehicles with some similarity
          .sort((a, b) => b.score - a.score) // Sort by score descending
          .slice(0, 4)
          .map(item => item.vehicle);
        
        setSimilarVehicles(scoredVehicles);
      }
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
  const equipmentList = (vehicle.Equipments || vehicle.Equipment || "").split(",").map(e => e.trim()).filter(e => e);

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
              <span className="text-[#0a0a0a] font-medium">{vehicle.Make} {vehicle.Model}</span>
            </div>

            <button onClick={() => router.back()} className="flex items-center gap-2 px-5 py-3 rounded-full bg-neutral-100 hover:bg-[#0a0a0a] hover:text-white transition-all duration-500 group">
              <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="text-sm font-medium">Back</span>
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
              <img src={mainImage} alt={`${vehicle.Year} ${vehicle.Make} ${vehicle.Model}`} className="w-full h-full object-cover" />
            </div>
            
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
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-[400px] xl:w-[440px] bg-neutral-50 p-6 lg:p-8 lg:h-[calc(100vh-6rem)] lg:sticky lg:top-24 flex flex-col">
          {/* Gallery Grid - Full Height Scrollable */}
          <AnimatedSection delay={300} direction="up" className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-4">
              <p className="text-neutral-500 text-sm font-medium">{images.length} Photos</p>
              <div className="flex items-center gap-2 text-neutral-400 text-xs">
                <svg className="w-3 h-3 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
                Scroll
              </div>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 scrollbar-hide">
              <div className="grid grid-cols-2 gap-3 pb-4">
                {images.map((img, index) => (
                  <button 
                    key={index} 
                    onClick={() => { setSelectedImage(index); setViewMode("gallery"); }} 
                    className={`relative aspect-[4/3] rounded-xl overflow-hidden transition-all duration-500 group ${
                      selectedImage === index 
                        ? "ring-2 ring-[#0a0a0a] shadow-xl scale-[0.98]" 
                        : "opacity-70 hover:opacity-100 hover:scale-[1.02]"
                    }`}
                  >
                    <img src={img} alt={`View ${index + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                    <span className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                      {index + 1}/{images.length}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Description + Price Section */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1800px] mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Description - Left Side */}
            <div className="lg:col-span-7 lg:col-start-1 order-1">
              <AnimatedSection delay={100} direction="left">
                <h2 className="text-3xl lg:text-4xl font-light text-[#0a0a0a] mb-6 flex items-center gap-4">
                  <span className="w-1 h-10 bg-[#0a0a0a] rounded-full" />
                  About This Vehicle
                </h2>
                <p className="text-neutral-600 text-lg leading-relaxed mb-10 text-justify">
                  {vehicle.WebAdDescription || `Experience the ${vehicle.Year} ${vehicle.Make} ${vehicle.Model}. This exceptional vehicle combines performance, style, and reliability. With its ${vehicle.Trim} trim level, you'll enjoy premium features and refined craftsmanship in every detail.`}
                </p>
                
                {/* Quick Specs Carousel - Auto-scrolling */}
                <div className="relative overflow-hidden group">
                  {/* Gradient overlays */}
                  <div className="absolute left-0 top-0 bottom-4 w-16 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
                  <div className="absolute right-0 top-0 bottom-4 w-16 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
                  
                  <div className="flex gap-4 animate-scroll-left hover:[animation-play-state:paused]">
                    {/* First set of specs */}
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
                      <div 
                        key={`first-${i}`} 
                        className="flex-shrink-0 w-40 bg-neutral-50 rounded-2xl p-5 hover:bg-neutral-100 hover:shadow-lg transition-all duration-300 cursor-default"
                      >
                        <p className="text-neutral-400 text-xs tracking-wider uppercase mb-2">{spec.label}</p>
                        <p className="text-[#0a0a0a] font-semibold text-lg">{spec.value || "N/A"}</p>
                      </div>
                    ))}
                    {/* Duplicate set for seamless loop */}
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
                      <div 
                        key={`second-${i}`} 
                        className="flex-shrink-0 w-40 bg-neutral-50 rounded-2xl p-5 hover:bg-neutral-100 hover:shadow-lg transition-all duration-300 cursor-default"
                      >
                        <p className="text-neutral-400 text-xs tracking-wider uppercase mb-2">{spec.label}</p>
                        <p className="text-[#0a0a0a] font-semibold text-lg">{spec.value || "N/A"}</p>
                      </div>
                    ))}
                  </div>
                  
                  {/* Pause hint */}
                  <p className="text-neutral-400 text-xs mt-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 9v6m4-6v6" />
                    </svg>
                    Hover to pause
                  </p>
                </div>
              </AnimatedSection>
            </div>

            {/* Price + CTA - Right Side */}
            <div className="lg:col-span-4 lg:col-start-9 order-2">
              <AnimatedSection delay={200} direction="right">
                <div className="bg-neutral-50 rounded-3xl p-8 lg:sticky lg:top-28">
                  {/* Price */}
                  <div className="mb-8">
                    <p className="text-neutral-400 text-sm tracking-wider mb-2">PRICE</p>
                    <p className="text-4xl lg:text-5xl font-light text-[#0a0a0a]">{formatPrice(vehicle.Price)}</p>
                  </div>

                  {/* CTA Buttons */}
                  <div className="space-y-3">
                    <button className="w-full bg-[#0a0a0a] text-white py-4 rounded-2xl font-medium tracking-wide hover:bg-neutral-800 transition-all duration-500 flex items-center justify-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Schedule Test Drive
                    </button>
                    <button className="w-full bg-white border border-neutral-200 text-[#0a0a0a] py-4 rounded-2xl font-medium tracking-wide hover:bg-neutral-100 transition-all duration-500 flex items-center justify-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      Call (555) 123-4567
                    </button>
                    <button className="w-full bg-white border border-neutral-200 text-[#0a0a0a] py-4 rounded-2xl font-medium tracking-wide hover:bg-neutral-100 transition-all duration-500 flex items-center justify-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      Book a Tour
                    </button>
                  </div>

                  {/* VIN */}
                  <div className="mt-6 pt-6 border-t border-neutral-200">
                    <p className="text-neutral-400 text-xs tracking-wider">VIN</p>
                    <p className="text-neutral-600 font-mono text-sm mt-1">{vehicle.VIN || "N/A"}</p>
                  </div>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* Features + Slideshow Section */}
      <section className="py-20 lg:py-28 bg-[#0a0a0a]">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left Side - Features */}
            <div>
              <AnimatedSection delay={100} direction="left">
                <p className="text-white/40 text-sm tracking-[0.3em] uppercase mb-6">What's Included</p>
                <h3 className="text-3xl lg:text-4xl font-light text-white mb-10">
                  Features & Equipment
                </h3>
                
                {equipmentList.length > 0 ? (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-4 scrollbar-hide">
                    {equipmentList.map((item, i) => (
                      <div 
                        key={i} 
                        className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all duration-300 group border border-white/5 hover:border-white/10"
                      >
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:scale-110 transition-all duration-300">
                          <svg className="w-5 h-5 text-white group-hover:text-[#0a0a0a] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-white/80 text-sm font-medium group-hover:text-white transition-colors">{item}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {[
                      "Premium Sound System",
                      "Leather Interior",
                      "Navigation System",
                      "Backup Camera",
                      "Bluetooth Connectivity",
                      "Climate Control",
                    ].map((item, i) => (
                      <div 
                        key={i} 
                        className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all duration-300 group border border-white/5"
                      >
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white transition-all duration-300">
                          <svg className="w-5 h-5 text-white group-hover:text-[#0a0a0a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-white/80 text-sm font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-8 pt-6 border-t border-white/10">
                  <p className="text-white/40 text-sm">
                    {equipmentList.length > 0 ? `${equipmentList.length} features included` : "Premium features standard"}
                  </p>
                </div>
              </AnimatedSection>
            </div>

            {/* Right Side - Image Slideshow */}
            <div>
              <AnimatedSection delay={200} direction="right">
                <FeaturesSlideshow images={images} vehicleName={`${vehicle.Year} ${vehicle.Make} ${vehicle.Model}`} />
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* Similar Cars Section */}
      {similarVehicles.length > 0 && (
        <section className="py-20 bg-neutral-50">
          <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
            <AnimatedSection delay={100} direction="up">
              <div className="text-center mb-12">
                <p className="text-neutral-400 text-sm tracking-[0.3em] uppercase mb-4">You May Also Like</p>
                <h2 className="text-3xl lg:text-4xl font-light text-[#0a0a0a]">Similar Vehicles</h2>
              </div>
            </AnimatedSection>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarVehicles.map((car, index) => {
                const carImages = car.PhotoURLs?.split(",").map(url => url.trim()).filter(url => url) || [];
                const carImage = carImages[0] || car.i1 || "";
                
                return (
                  <AnimatedSection key={car["Vehicle ID"] || car.VIN} delay={150 * index} direction="up" className="h-full">
                    <Link 
                      href={`/vehicles/${car["Vehicle ID"] || car.VIN}`}
                      className="group flex flex-col h-full bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-neutral-100"
                    >
                      {/* Image */}
                      <div className="relative aspect-[4/3] overflow-hidden flex-shrink-0">
                        <img 
                          src={carImage} 
                          alt={`${car.Year} ${car.Make} ${car.Model}`}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        {/* Price Badge */}
                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full">
                          <p className="text-[#0a0a0a] font-semibold">{formatPrice(car.Price)}</p>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="p-6 flex flex-col flex-grow">
                        <p className="text-neutral-400 text-xs tracking-wider uppercase mb-2">{car.Condition || "Pre-Owned"}</p>
                        <h3 className="text-lg font-medium text-[#0a0a0a] mb-2 group-hover:text-neutral-600 transition-colors line-clamp-1">
                          {car.Year} {car.Make} {car.Model}
                        </h3>
                        <p className="text-neutral-500 text-sm mb-4 h-5 line-clamp-1">{car.Trim || "-"}</p>
                        
                        {/* Quick Specs */}
                        <div className="flex items-center gap-4 text-xs text-neutral-400">
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            {formatMileage(car.Mileage)} mi
                          </span>
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            {car.Transmission || "Auto"}
                          </span>
                        </div>

                        {/* View Button - pushed to bottom */}
                        <div className="mt-auto pt-4 border-t border-neutral-100">
                          <span className="flex items-center justify-between text-sm font-medium text-[#0a0a0a] group-hover:text-neutral-600">
                            View Details
                            <svg className="w-5 h-5 transform group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </Link>
                  </AnimatedSection>
                );
              })}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
