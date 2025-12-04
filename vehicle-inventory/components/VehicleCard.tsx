"use client";

import Link from "next/link";
import { Vehicle } from "@/types/vehicle";
import { useState } from "react";
import { getVehicleDetailUrl } from "@/lib/utils";

interface VehicleCardProps {
  vehicle: Vehicle;
}

export default function VehicleCard({ vehicle }: VehicleCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Only show first 3 images on home page
  const images = vehicle.photoURLs.length > 0
    ? vehicle.photoURLs.slice(0, 3)
    : ["/placeholder-car.jpg"];

  const estimatedMonthlyPayment = Math.round(vehicle.price / 60);
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(vehicle.price);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-xl transition-all duration-200 overflow-hidden group h-full flex flex-col hover:scale-105 hover:-translate-y-1">
      {/* Image Carousel */}
      <div className="relative h-56 bg-gray-100">
        {/* Watermark */}
        <div className="absolute top-4 left-4 z-10 text-white text-2xl font-bold opacity-20 tracking-wider">
          TUMMALA
        </div>

        {/* Recent Badge */}
        {vehicle.condition === "New" && (
          <div className="absolute top-4 left-20 z-10 bg-purple-600 text-white text-xs font-semibold px-3 py-1 rounded-full border-2 border-white">
            Recent
          </div>
        )}

        {/* Main Image */}
        <div className="relative w-full h-full">
          <img
            src={images[currentImageIndex]}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <svg className="w-4 h-4 stroke-black" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <svg className="w-4 h-4 stroke-black" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Image Indicators */}
        {images.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => goToImage(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentImageIndex
                    ? 'bg-white'
                    : 'bg-white/50 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Vehicle Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-3">
          {vehicle.year} {vehicle.make} {vehicle.model}
        </h3>

        {/* VIN and Stock Number */}
        <div className="text-xs text-gray-500 mb-3">
          <div>VIN: {vehicle.vin}</div>
          <div>Stock #: {vehicle.stockNumber}</div>
        </div>

        {/* Price */}
        <div className="mb-4">
          <div className="text-2xl font-bold text-gray-900">
            {formattedPrice}
          </div>
          <div className="text-sm text-gray-600">
            ${estimatedMonthlyPayment}/mo estimated
          </div>
        </div>

        {/* Preview Link */}
        <div className="mt-auto pt-3">
          <Link
            href={getVehicleDetailUrl(vehicle)}
            className="block w-full text-center border-2 border-gray-300 hover:border-blue-600 text-gray-700 hover:text-blue-600 font-medium py-2.5 px-4 rounded-lg transition-all group-hover:border-blue-500 group-hover:shadow-lg group-hover:shadow-blue-500/50"
          >
            Preview Car
          </Link>
        </div>
      </div>
    </div>
  );
}
