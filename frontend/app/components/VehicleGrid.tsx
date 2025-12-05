"use client";

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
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

interface VehicleGridProps {
  onAddVehicle: () => void;
}

export interface VehicleGridRef {
  addVehicle: (vehicle: Vehicle) => void;
}

const carTypes = [
  { key: "all", label: "All Cars", image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=400&q=80" },
  { key: "suvs", label: "SUVs", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&q=80" },
  { key: "trucks", label: "Trucks", image: "https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=400&q=80" },
  { key: "sedans", label: "Sedans", image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&q=80" },
  { key: "coupes", label: "Coupes", image: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&q=80" },
  { key: "luxury", label: "Luxury", image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&q=80" },
  { key: "electric", label: "Electric", image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&q=80" },
  { key: "sports", label: "Sports", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400&q=80" },
];

const sortOptions = [
  { key: "default", label: "Default" },
  { key: "price-low", label: "Price: Low to High" },
  { key: "price-high", label: "Price: High to Low" },
  { key: "year-new", label: "Year: Newest First" },
  { key: "year-old", label: "Year: Oldest First" },
  { key: "mileage-low", label: "Mileage: Low to High" },
  { key: "mileage-high", label: "Mileage: High to Low" },
];

const priceRanges = [
  { key: "all", label: "Any Price" },
  { key: "0-20000", label: "Under $20K" },
  { key: "20000-35000", label: "$20K - $35K" },
  { key: "35000-50000", label: "$35K - $50K" },
  { key: "50000-100000", label: "$50K - $100K" },
  { key: "100000+", label: "$100K+" },
];

const yearRanges = [
  { key: "all", label: "Any Year" },
  { key: "2024", label: "2024" },
  { key: "2023", label: "2023" },
  { key: "2020-2022", label: "2020-2022" },
  { key: "2015-2019", label: "2015-2019" },
  { key: "classic", label: "Classic (<2000)" },
];

const VehicleGrid = forwardRef<VehicleGridRef, VehicleGridProps>(({ onAddVehicle }, ref) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [headerVisible, setHeaderVisible] = useState(false);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [hoveredFilter, setHoveredFilter] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("default");
  const [priceRange, setPriceRange] = useState("all");
  const [yearRange, setYearRange] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 5;
  const headerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  // Expose addVehicle method to parent
  useImperativeHandle(ref, () => ({
    addVehicle: (vehicle: Vehicle) => {
      setVehicles(prev => [vehicle, ...prev]);
      setFilter("all");
      setPriceRange("all");
      setYearRange("all");
      setSortBy("default");
      setCurrentPage(1);
    }
  }));

  useEffect(() => {
    fetchVehicles();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setHeaderVisible(true); },
      { threshold: 0.1 }
    );
    if (headerRef.current) observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, sortBy, priceRange, yearRange]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://127.0.0.1:5000/api/vehicles");
      if (!response.ok) throw new Error("Failed to fetch vehicles");
      const data = await response.json();
      // Reverse to show recently added vehicles at the top
      setVehicles(data.reverse());
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  // Filter by category
  const categoryFiltered = vehicles.filter((vehicle) => {
    if (filter === "all") return true;
    const model = vehicle.Model?.toLowerCase() || "";
    const trim = vehicle.Trim?.toLowerCase() || "";
    const fuelType = vehicle["Fuel Type"]?.toLowerCase() || "";
    const make = vehicle.Make?.toLowerCase() || "";
    
    if (filter === "trucks") return model.includes("f150") || model.includes("sierra") || trim.includes("pickup") || trim.includes("crew cab");
    if (filter === "suvs") return model.includes("rav4") || model.includes("highlander") || model.includes("wrangler") || model.includes("qx") || trim.includes("sport utility");
    if (filter === "sedans") return model.includes("altima") || model.includes("civic") || model.includes("accord") || trim.includes("sedan");
    if (filter === "coupes") return trim.includes("coupe") || model.includes("mustang");
    if (filter === "luxury") return model.includes("nsx") || model.includes("qx") || make.includes("infiniti") || make.includes("lexus") || make.includes("bmw");
    if (filter === "electric") return fuelType.includes("electric") || fuelType.includes("hybrid") || model.includes("4xe");
    if (filter === "sports") return model.includes("nsx") || model.includes("mustang") || model.includes("corvette");
    return true;
  });

  // Filter by price
  const priceFiltered = categoryFiltered.filter((vehicle) => {
    if (priceRange === "all") return true;
    const price = vehicle.Price;
    if (priceRange === "0-20000") return price < 20000;
    if (priceRange === "20000-35000") return price >= 20000 && price < 35000;
    if (priceRange === "35000-50000") return price >= 35000 && price < 50000;
    if (priceRange === "50000-100000") return price >= 50000 && price < 100000;
    if (priceRange === "100000+") return price >= 100000;
    return true;
  });

  // Filter by year
  const yearFiltered = priceFiltered.filter((vehicle) => {
    if (yearRange === "all") return true;
    const year = vehicle.Year;
    if (yearRange === "2024") return year === 2024;
    if (yearRange === "2023") return year === 2023;
    if (yearRange === "2020-2022") return year >= 2020 && year <= 2022;
    if (yearRange === "2015-2019") return year >= 2015 && year <= 2019;
    if (yearRange === "classic") return year < 2000;
    return true;
  });

  // Sort
  const filteredVehicles = [...yearFiltered].sort((a, b) => {
    if (sortBy === "price-low") return a.Price - b.Price;
    if (sortBy === "price-high") return b.Price - a.Price;
    if (sortBy === "year-new") return b.Year - a.Year;
    if (sortBy === "year-old") return a.Year - b.Year;
    if (sortBy === "mileage-low") return a.Mileage - b.Mileage;
    if (sortBy === "mileage-high") return b.Mileage - a.Mileage;
    return 0;
  });

  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedVehicles = filteredVehicles.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const activeFiltersCount = [priceRange !== "all", yearRange !== "all", sortBy !== "default"].filter(Boolean).length;

  const clearAllFilters = () => {
    setFilter("all");
    setPriceRange("all");
    setYearRange("all");
    setSortBy("default");
  };

  const formatPrice = (price: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
  const formatMileage = (mileage: number) => new Intl.NumberFormat("en-US").format(mileage);

  return (
    <section id="inventory" className="py-24 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div ref={headerRef} className={`flex flex-col lg:flex-row lg:items-end lg:justify-between mb-12 transition-all duration-1000 ${headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-12 h-px bg-[#0a0a0a]" />
              <span className="text-neutral-500 text-sm tracking-[0.2em] uppercase">Our Collection</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-light text-[#0a0a0a] mb-3">Browse <span className="font-semibold">Inventory</span></h2>
            <p className="text-neutral-500 text-lg">Discover your next vehicle from our curated selection</p>
          </div>
          <button onClick={onAddVehicle} className={`mt-8 lg:mt-0 bg-[#0a0a0a] text-white px-8 py-4 rounded-full font-medium tracking-wide transition-all duration-500 hover:bg-neutral-800 flex items-center gap-3 ${headerVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`} style={{ transitionDelay: "200ms" }}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg>
            Add Vehicle
          </button>
        </div>

        {/* Visual Filter Cards */}
        <div className={`mb-8 transition-all duration-1000 delay-200 ${headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {carTypes.map((type, index) => (
              <button key={type.key} onClick={() => setFilter(type.key)} onMouseEnter={() => setHoveredFilter(type.key)} onMouseLeave={() => setHoveredFilter(null)}
                className={`group relative aspect-[4/3] rounded-2xl overflow-hidden transition-all duration-500 ${filter === type.key ? "ring-2 ring-[#0a0a0a] ring-offset-2" : "hover:ring-2 hover:ring-neutral-300 hover:ring-offset-2"}`}
                style={{ transitionDelay: `${index * 50}ms` }}>
                <img src={type.image} alt={type.label} className={`w-full h-full object-cover transition-all duration-700 ${hoveredFilter === type.key || filter === type.key ? "scale-110" : "scale-100"}`} />
                <div className={`absolute inset-0 transition-all duration-500 ${filter === type.key ? "bg-gradient-to-t from-black/80 via-black/40 to-black/20" : "bg-gradient-to-t from-black/70 via-black/30 to-transparent"}`} />
                <div className="absolute inset-0 flex flex-col items-center justify-end p-3">
                  <span className={`text-white font-medium text-sm tracking-wide transition-all duration-300 ${filter === type.key ? "translate-y-0" : "translate-y-1 group-hover:translate-y-0"}`}>{type.label}</span>
                  {filter === type.key && <div className="w-6 h-1 bg-white rounded-full mt-2" />}
                </div>
                {filter === type.key && (
                  <div className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-[#0a0a0a]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Loading & Error States */}
        {loading && (
          <div className="bg-white rounded-2xl overflow-hidden">
            <div className="p-8 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-6">
                  <div className="w-24 h-16 skeleton rounded-lg" />
                  <div className="flex-1 space-y-2"><div className="h-4 skeleton w-1/3" /><div className="h-3 skeleton w-1/4" /></div>
                  <div className="h-5 skeleton w-24" />
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="text-center py-24 bg-white rounded-3xl">
            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 className="text-xl font-semibold text-[#0a0a0a] mb-2">Unable to Load</h3>
            <p className="text-neutral-500 mb-6">{error}</p>
            <button onClick={fetchVehicles} className="bg-[#0a0a0a] text-white px-8 py-3 rounded-full font-medium transition-all hover:bg-neutral-800">Try Again</button>
          </div>
        )}

        {/* Vehicle Table */}
        {!loading && !error && (
          <>
            {/* Filter Bar */}
            <div className="bg-white rounded-2xl p-4 mb-6 border border-neutral-100 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Left - Results & Toggle */}
                <div className="flex items-center gap-4">
                  <p className="text-neutral-500">
                    <span className="text-[#0a0a0a] font-semibold text-xl">{filteredVehicles.length}</span>
                    <span className="ml-2">vehicles</span>
                  </p>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                      showFilters || activeFiltersCount > 0
                        ? "bg-[#0a0a0a] text-white"
                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                    Filters
                    {activeFiltersCount > 0 && (
                      <span className="w-5 h-5 bg-white text-[#0a0a0a] rounded-full text-xs flex items-center justify-center font-semibold">
                        {activeFiltersCount}
                      </span>
                    )}
                  </button>
                  {(activeFiltersCount > 0 || filter !== "all") && (
                    <button onClick={clearAllFilters} className="text-sm text-neutral-500 hover:text-[#0a0a0a] transition-colors">
                      Clear all
                    </button>
                  )}
                </div>

                {/* Right - Sort */}
                <div className="flex items-center gap-3">
                  <span className="text-sm text-neutral-500">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 text-sm font-medium text-[#0a0a0a] focus:outline-none focus:ring-2 focus:ring-[#0a0a0a] focus:border-transparent cursor-pointer appearance-none pr-10 bg-no-repeat bg-right"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23666'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundSize: "20px", backgroundPosition: "right 10px center" }}
                  >
                    {sortOptions.map((option) => (
                      <option key={option.key} value={option.key}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Expandable Filters */}
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-hidden transition-all duration-500 ${showFilters ? "mt-4 pt-4 border-t border-neutral-100 max-h-40 opacity-100" : "max-h-0 opacity-0"}`}>
                {/* Price Range */}
                <div>
                  <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Price Range</label>
                  <div className="flex flex-wrap gap-2">
                    {priceRanges.map((range) => (
                      <button
                        key={range.key}
                        onClick={() => setPriceRange(range.key)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                          priceRange === range.key
                            ? "bg-[#0a0a0a] text-white"
                            : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                        }`}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Year Range */}
                <div>
                  <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Year</label>
                  <div className="flex flex-wrap gap-2">
                    {yearRanges.map((range) => (
                      <button
                        key={range.key}
                        onClick={() => setYearRange(range.key)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                          yearRange === range.key
                            ? "bg-[#0a0a0a] text-white"
                            : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                        }`}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div ref={tableRef} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-neutral-100">
              <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-neutral-50 border-b border-neutral-100 text-sm font-medium text-neutral-500 uppercase tracking-wider">
                <div className="col-span-4 lg:col-span-5">Vehicle</div>
                <div className="col-span-2 hidden lg:block">VIN</div>
                <div className="col-span-2">Mileage</div>
                <div className="col-span-3 lg:col-span-2">Price</div>
                <div className="col-span-1"></div>
              </div>

              <div className="divide-y divide-neutral-100">
                {paginatedVehicles.map((vehicle, index) => {
                  const vehicleId = vehicle["Vehicle ID"] || vehicle.VIN;
                  const primaryImage = vehicle.i1 || vehicle.PhotoURLs?.split(",")[0] || "";
                  
                  return (
                    <Link key={vehicleId} href={`/vehicles/${vehicleId}`}
                      className={`grid grid-cols-12 gap-4 px-6 py-5 items-center transition-all duration-300 ${hoveredRow === vehicleId ? "bg-neutral-50" : "bg-white"}`}
                      style={{ opacity: headerVisible ? 1 : 0, transform: headerVisible ? "translateY(0)" : "translateY(20px)", transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${index * 50}ms` }}
                      onMouseEnter={() => setHoveredRow(vehicleId)}
                      onMouseLeave={() => setHoveredRow(null)}>
                      <div className="col-span-4 lg:col-span-5 flex items-center gap-4">
                        <div className={`relative w-24 h-16 lg:w-32 lg:h-20 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0 transition-transform duration-500 ${hoveredRow === vehicleId ? "scale-105" : ""}`}>
                          {primaryImage ? (
                            <img src={primaryImage} alt={`${vehicle.Year} ${vehicle.Make} ${vehicle.Model}`} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-neutral-300">
                              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                          )}
                          {vehicle.Condition && <span className="absolute top-1.5 left-1.5 bg-[#0a0a0a] text-white text-[10px] font-medium px-2 py-0.5 rounded-full">{vehicle.Condition}</span>}
                        </div>
                        <div className="min-w-0">
                          <h3 className={`font-semibold text-[#0a0a0a] truncate transition-colors duration-300 ${hoveredRow === vehicleId ? "text-neutral-600" : ""}`}>{vehicle.Year} {vehicle.Make} {vehicle.Model}</h3>
                          <p className="text-sm text-neutral-400 truncate">{vehicle.Trim}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {vehicle["Fuel Type"] && <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">{vehicle["Fuel Type"]}</span>}
                            {vehicle.Transmission && <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full hidden sm:inline">{vehicle.Transmission}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="col-span-2 hidden lg:flex items-center">
                        <span className="text-sm text-neutral-600 font-mono tracking-tight">{vehicle.VIN ? `...${vehicle.VIN.slice(-8)}` : "N/A"}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-[#0a0a0a] font-medium">{formatMileage(vehicle.Mileage)}</span>
                        <span className="text-neutral-400 ml-1 text-sm">mi</span>
                      </div>
                      <div className="col-span-3 lg:col-span-2">
                        <span className={`text-lg font-semibold transition-all duration-300 ${hoveredRow === vehicleId ? "text-[#0a0a0a] scale-105" : "text-[#0a0a0a]"}`}>{formatPrice(vehicle.Price)}</span>
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${hoveredRow === vehicleId ? "bg-[#0a0a0a] text-white" : "bg-neutral-100 text-neutral-400"}`}>
                          <svg className={`w-4 h-4 transition-transform duration-500 ${hoveredRow === vehicleId ? "translate-x-0.5" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" /></svg>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-5 border-t border-neutral-100 bg-neutral-50/50">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-neutral-500">
                      Showing <span className="font-medium text-[#0a0a0a]">{startIndex + 1}</span> to <span className="font-medium text-[#0a0a0a]">{Math.min(endIndex, filteredVehicles.length)}</span> of <span className="font-medium text-[#0a0a0a]">{filteredVehicles.length}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${currentPage === 1 ? "bg-neutral-100 text-neutral-300 cursor-not-allowed" : "bg-white border border-neutral-200 text-neutral-600 hover:bg-[#0a0a0a] hover:text-white hover:border-[#0a0a0a]"}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" /></svg>
                      </button>
                      <div className="flex items-center gap-1">
                        {getPageNumbers().map((page, index) => (
                          page === "..." ? (
                            <span key={`ellipsis-${index}`} className="w-10 h-10 flex items-center justify-center text-neutral-400">···</span>
                          ) : (
                            <button key={page} onClick={() => handlePageChange(page as number)}
                              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${currentPage === page ? "bg-[#0a0a0a] text-white" : "bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100"}`}>
                              {page}
                            </button>
                          )
                        ))}
                      </div>
                      <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${currentPage === totalPages ? "bg-neutral-100 text-neutral-300 cursor-not-allowed" : "bg-white border border-neutral-200 text-neutral-600 hover:bg-[#0a0a0a] hover:text-white hover:border-[#0a0a0a]"}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" /></svg>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {filteredVehicles.length === 0 && (
              <div className="text-center py-24 bg-white rounded-3xl mt-6">
                <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                </div>
                <h3 className="text-xl font-semibold text-[#0a0a0a] mb-2">No Vehicles Found</h3>
                <p className="text-neutral-500 mb-6">Try adjusting your filters</p>
                <button onClick={clearAllFilters} className="bg-[#0a0a0a] text-white px-6 py-3 rounded-full font-medium hover:bg-neutral-800 transition-all">Clear All Filters</button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
});

VehicleGrid.displayName = "VehicleGrid";

export default VehicleGrid;
