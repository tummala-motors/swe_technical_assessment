"use client";

import { useState, useEffect, useRef } from "react";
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
  i1: string;
}

interface VehicleCardProps {
  vehicle: Vehicle;
  index: number;
}

export default function VehicleCard({ vehicle, index }: VehicleCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const images = vehicle.PhotoURLs?.split(",") || [];
  const primaryImage = vehicle.i1 || images[0] || "https://via.placeholder.com/400x300?text=No+Image";
  const vehicleId = vehicle["Vehicle ID"] || vehicle.VIN;

  // Scroll animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), (index % 3) * 100);
        }
      },
      { threshold: 0.1 }
    );
    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [index]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatMileage = (mileage: number) => {
    if (mileage >= 1000) {
      return `${Math.round(mileage / 1000)}K mi`;
    }
    return `${mileage} mi`;
  };

  return (
    <div ref={cardRef}>
      <Link 
        href={`/vehicles/${vehicleId}`}
        className={`group block bg-white rounded-2xl overflow-hidden transition-all duration-700 ease-out ${
          isVisible 
            ? "opacity-100 translate-y-0" 
            : "opacity-0 translate-y-12"
        }`}
        style={{
          boxShadow: isHovered 
            ? "0 30px 60px -15px rgba(0, 0, 0, 0.2)" 
            : "0 4px 20px rgba(0, 0, 0, 0.05)"
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Container */}
        <div className="relative h-56 overflow-hidden bg-neutral-100">
          <img
            src={imageError ? "https://via.placeholder.com/400x300?text=No+Image" : primaryImage}
            alt={`${vehicle.Year} ${vehicle.Make} ${vehicle.Model}`}
            className={`w-full h-full object-cover transition-all duration-700 ease-out ${
              isHovered ? "scale-110" : "scale-100"
            }`}
            onError={() => setImageError(true)}
          />
          
          {/* Gradient overlay */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-500 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`} />
          
          {/* Favorite Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsFavorite(!isFavorite);
            }}
            className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-500 ${
              isFavorite 
                ? "bg-[#0a0a0a] text-white" 
                : "bg-white/90 backdrop-blur-sm text-neutral-400 hover:text-[#0a0a0a]"
            }`}
          >
            <svg
              className="w-5 h-5"
              fill={isFavorite ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>

          {/* Condition Badge */}
          {vehicle.Condition && (
            <div className="absolute top-4 left-4">
              <span className="bg-[#0a0a0a] text-white text-xs font-medium px-4 py-2 rounded-full tracking-wide">
                {vehicle.Condition}
              </span>
            </div>
          )}

          {/* Quick View */}
          <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}>
            <span className="bg-white text-[#0a0a0a] font-medium px-6 py-3 rounded-full flex items-center gap-2 shadow-xl">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              View Details
            </span>
          </div>

          {/* Image Count */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {images.length}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Year, Make, Model */}
          <h3 className={`text-lg font-semibold text-[#0a0a0a] mb-1 transition-colors duration-300 ${
            isHovered ? "text-neutral-600" : ""
          }`}>
            {vehicle.Year} {vehicle.Make} {vehicle.Model}
          </h3>
          
          {vehicle.Trim && (
            <p className="text-sm text-neutral-400 truncate mb-4">{vehicle.Trim}</p>
          )}

          {/* Price & Mileage */}
          <div className="flex items-baseline gap-3 mb-4">
            <p className="text-2xl font-semibold text-[#0a0a0a]">
              {formatPrice(vehicle.Price)}
            </p>
            <span className="text-neutral-300">•</span>
            <p className="text-neutral-500">
              {formatMileage(vehicle.Mileage)}
            </p>
          </div>

          {/* Divider */}
          <div className="h-px bg-neutral-100 mb-4" />

          {/* Footer */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-400">
              Tummala Motors
            </p>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
              isHovered 
                ? "bg-[#0a0a0a] text-white" 
                : "bg-neutral-100 text-neutral-400"
            }`}>
              <svg className={`w-4 h-4 transition-transform duration-500 ${isHovered ? "translate-x-0.5" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
