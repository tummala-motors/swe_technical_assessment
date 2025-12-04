"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { fetchVehicleById } from "@/lib/vehicleService";
import { Vehicle } from "@/types/vehicle";
import { useState, useEffect } from "react";

export default function VehicleDetailPage() {
  const params = useParams();
  const vehicleId = params.id as string;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [showAllImages, setShowAllImages] = useState(false);
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomEnabled) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({ x, y });
  };

  const toggleZoom = () => {
    setZoomEnabled(!zoomEnabled);
  };

  // Fetch vehicle from Supabase
  useEffect(() => {
    const loadVehicle = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchVehicleById(vehicleId);
        setVehicle(data);
      } catch (err) {
        console.error("Error loading vehicle:", err);
        setError("Failed to load vehicle details.");
      } finally {
        setIsLoading(false);
      }
    };

    loadVehicle();
  }, [vehicleId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading vehicle details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {error ? "Error Loading Vehicle" : "Vehicle Not Found"}
            </h1>
            <p className="text-gray-600 mb-4">
              {error || "The vehicle you're looking for doesn't exist."}
            </p>
            <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">
              Back to Inventory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images = vehicle.photoURLs.length > 0 ? vehicle.photoURLs : ["/placeholder-car.jpg"];
  const estimatedMonthlyPayment = Math.round(vehicle.price / 60);
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(vehicle.price);
  const formattedMileage = new Intl.NumberFormat("en-US").format(vehicle.mileage);

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "features", label: "Features" },
    { id: "details", label: "Vehicle Details" },
    { id: "pricing", label: "Pricing" },
  ];

  // Format description into readable paragraphs
  const formatDescription = (text: string) => {
    // Split at common breaking points for better readability
    const paragraphs = text
      .replace(/(\. )(Priced at|Enjoy|Drive with|Act now)/g, '.\n\n$2')
      .replace(/(transmission with [^.]+\.)/g, '$1\n\n')
      .split('\n\n')
      .filter(p => p.trim().length > 0);

    return paragraphs;
  };

  const descriptionParagraphs = formatDescription(vehicle.description || '');

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-600">
            <li>
              <Link href="/" className="hover:text-gray-900">
                All Cars
              </Link>
            </li>
            <li>/</li>
            <li>
              <span className="hover:text-gray-900">{vehicle.make}</span>
            </li>
            <li>/</li>
            <li className="text-gray-900 font-medium">{vehicle.model}</li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Images */}
          <div className="lg:col-span-2">
            {/* Main Image */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-4">
              <div
                className={`relative aspect-[4/3] bg-gray-100 overflow-hidden ${zoomEnabled ? 'cursor-zoom-in' : ''}`}
                onMouseMove={handleMouseMove}
              >
                <img
                  src={images[currentImageIndex]}
                  alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                  className="w-full h-full object-contain transition-transform duration-200 ease-out"
                  style={
                    zoomEnabled
                      ? {
                          transform: "scale(2)",
                          transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                        }
                      : {}
                  }
                />

                {/* Navigation Arrows */}
                {images.length > 1 && !zoomEnabled && (
                  <>
                    <button
                      onClick={() =>
                        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
                      }
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-3 shadow-lg"
                    >
                      <svg className="w-6 h-6 stroke-black" fill="none" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setCurrentImageIndex((prev) => (prev + 1) % images.length)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-3 shadow-lg"
                    >
                      <svg className="w-6 h-6 stroke-black" fill="none" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                )}

                {/* Zoom Toggle Button */}
                <button
                  onClick={toggleZoom}
                  className={`absolute bottom-4 right-4 rounded-full p-3 shadow-lg transition-colors ${
                    zoomEnabled
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-white/90 hover:bg-white text-gray-700'
                  }`}
                >
                  {zoomEnabled ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Image Thumbnails */}
            <div className="mb-6">
              <div className="grid grid-cols-4 gap-3">
                {images.slice(0, showAllImages ? images.length : 8).map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`relative aspect-video bg-gray-100 rounded-lg overflow-hidden border-2 transition-all ${
                      currentImageIndex === index ? "border-blue-600" : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img src={image} alt={`View ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Reveal All Images Button */}
              {images.length > 8 && !showAllImages && (
                <button
                  onClick={() => setShowAllImages(true)}
                  className="mt-4 w-full bg-white border-2 border-gray-300 hover:border-blue-600 text-gray-700 hover:text-blue-600 font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                  Reveal all images ({images.length - 8} more)
                </button>
              )}

              {/* Collapse Images Button */}
              {showAllImages && images.length > 8 && (
                <button
                  onClick={() => setShowAllImages(false)}
                  className="mt-4 w-full bg-white border-2 border-gray-300 hover:border-blue-600 text-gray-700 hover:text-blue-600 font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                  Show less
                </button>
              )}
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6" aria-label="Tabs">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                        activeTab === tab.id
                          ? "border-blue-600 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === "overview" && (
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                      Why You'll Love This {vehicle.model}
                    </h2>
                    <div className="space-y-4">
                      {descriptionParagraphs.map((paragraph, index) => (
                        <p key={index} className="text-gray-700 leading-relaxed text-base">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "features" && (
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Features & Equipment</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Exterior</h3>
                        <ul className="space-y-1 text-gray-700">
                          <li className="flex items-start">
                            <span className="text-blue-600 mr-2">✓</span>
                            {vehicle.exteriorColor} Exterior
                          </li>
                          <li className="flex items-start">
                            <span className="text-blue-600 mr-2">✓</span>
                            {vehicle.transmission} Transmission
                          </li>
                          {vehicle.fuelType && (
                            <li className="flex items-start">
                              <span className="text-blue-600 mr-2">✓</span>
                              {vehicle.fuelType} Engine
                            </li>
                          )}
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Interior</h3>
                        <ul className="space-y-1 text-gray-700">
                          <li className="flex items-start">
                            <span className="text-blue-600 mr-2">✓</span>
                            {vehicle.interiorColor} Interior
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "details" && (
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Vehicle Details</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div>
                          <span className="text-gray-600 text-sm">VIN</span>
                          <p className="font-medium text-gray-900">{vehicle.vin}</p>
                        </div>
                        <div>
                          <span className="text-gray-600 text-sm">Stock Number</span>
                          <p className="font-medium text-gray-900">{vehicle.stockNumber}</p>
                        </div>
                        <div>
                          <span className="text-gray-600 text-sm">Year</span>
                          <p className="font-medium text-gray-900">{vehicle.year}</p>
                        </div>
                        <div>
                          <span className="text-gray-600 text-sm">Make</span>
                          <p className="font-medium text-gray-900">{vehicle.make}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <span className="text-gray-600 text-sm">Model</span>
                          <p className="font-medium text-gray-900">{vehicle.model}</p>
                        </div>
                        {vehicle.trim && (
                          <div>
                            <span className="text-gray-600 text-sm">Trim</span>
                            <p className="font-medium text-gray-900">{vehicle.trim}</p>
                          </div>
                        )}
                        <div>
                          <span className="text-gray-600 text-sm">Mileage</span>
                          <p className="font-medium text-gray-900">{formattedMileage} miles</p>
                        </div>
                        {vehicle.condition && (
                          <div>
                            <span className="text-gray-600 text-sm">Condition</span>
                            <p className="font-medium text-gray-900">{vehicle.condition}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "pricing" && (
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Pricing Information</h2>
                    <div className="bg-gray-50 rounded-lg p-6">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-gray-600">Vehicle Price</span>
                        <span className="text-2xl font-bold text-gray-900">{formattedPrice}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Estimated Monthly Payment</span>
                        <span className="text-lg font-semibold text-gray-900">${estimatedMonthlyPayment}/mo</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              {/* Title */}
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </h1>

              {/* Subtitle */}
              <p className="text-gray-600 mb-4">
                {vehicle.trim && `${vehicle.trim} · `}
                {formattedMileage} miles
              </p>

              {/* Price */}
              <div className="mb-4">
                <div className="mb-2">
                  <span className="text-3xl font-bold text-gray-900">{formattedPrice}</span>
                </div>
                <p className="text-gray-600 text-sm flex items-center">
                  Estimated ${estimatedMonthlyPayment}/mo
                  <svg className="w-4 h-4 ml-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </p>
                <p className="text-gray-500 text-sm">$0 cash down</p>
              </div>

              {/* Shipping Info */}
              <p className="text-gray-600 text-sm mb-6">
                <span className="font-medium">Free shipping</span>
              </p>

              {/* CTA Button */}
              <button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors mb-4">
                Get started
              </button>

              {/* Vehicle Info */}
              <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">VIN</span>
                  <span className="font-medium text-gray-900">{vehicle.vin}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Stock #</span>
                  <span className="font-medium text-gray-900">{vehicle.stockNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Exterior</span>
                  <span className="font-medium text-gray-900">{vehicle.exteriorColor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Interior</span>
                  <span className="font-medium text-gray-900">{vehicle.interiorColor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Transmission</span>
                  <span className="font-medium text-gray-900">{vehicle.transmission}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
