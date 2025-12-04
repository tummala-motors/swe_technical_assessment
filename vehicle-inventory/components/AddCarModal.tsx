"use client";

import { useState, useRef, useEffect } from "react";
import { addVehicle } from "@/lib/vehicleService";

interface AddCarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AddCarModal({ isOpen, onClose, onSuccess }: AddCarModalProps) {
  const [imageUrls, setImageUrls] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      // Parse image URLs (comma-separated or newline-separated)
      const photoURLs = imageUrls
        .split(/[,\n]/)
        .map(url => url.trim())
        .filter(url => url.length > 0);

      // Create vehicle object with form data
      await addVehicle({
        dealerName: "Tummala Motors, LLC", // Default dealer name
        vin: formData.get("vin") as string,
        year: parseInt(formData.get("year") as string),
        make: formData.get("manufacturer") as string,
        model: formData.get("model") as string,
        trim: formData.get("trim") as string || undefined,
        price: parseFloat(formData.get("price") as string),
        mileage: parseInt(formData.get("mileage") as string),
        condition: formData.get("condition") as string || undefined,
        stockNumber: `STK-${Date.now()}`, // Auto-generated stock number
        exteriorColor: formData.get("exteriorColor") as string,
        interiorColor: formData.get("interiorColor") as string,
        transmission: formData.get("transmission") as string,
        fuelType: formData.get("fuelType") as string || undefined,
        description: formData.get("description") as string,
        photoURLs: photoURLs,
      });

      // Reset form and state
      formRef.current?.reset();
      setImageUrls("");

      // Call success callback and close modal
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error("Error adding vehicle:", err);
      setError("Failed to add vehicle. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col z-10 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
            <h2 className="text-2xl font-bold text-gray-900">Add New Car</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
            {/* Error Message */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="space-y-6">
              {/* Image URLs */}
              <div>
                <label htmlFor="imageUrls" className="block text-sm font-medium text-gray-700 mb-2">
                  Car Image URLs <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="imageUrls"
                  value={imageUrls}
                  onChange={(e) => setImageUrls(e.target.value)}
                  required
                  rows={4}
                  placeholder="Enter image URLs (one per line or comma-separated)&#10;Example:&#10;https://example.com/image1.jpg,&#10;https://example.com/image2.jpg"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none font-mono text-sm text-gray-900"
                ></textarea>
                <p className="mt-2 text-xs text-gray-500">
                  Separate multiple URLs with commas or new lines
                </p>
              </div>

              {/* VIN */}
              <div>
                <label htmlFor="vin" className="block text-sm font-medium text-gray-700 mb-2">
                  VIN <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="vin"
                  name="vin"
                  required
                  placeholder="Enter 17-character VIN"
                  maxLength={17}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                />
              </div>

              {/* Year and Make (Side by Side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-2">
                    Year <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="year"
                    name="year"
                    required
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    placeholder="e.g., 2024"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label htmlFor="manufacturer" className="block text-sm font-medium text-gray-700 mb-2">
                    Make <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="manufacturer"
                    name="manufacturer"
                    required
                    placeholder="e.g., Toyota, Ford, Honda"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                  />
                </div>
              </div>

              {/* Model and Trim (Side by Side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-2">
                    Model <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="model"
                    name="model"
                    required
                    placeholder="e.g., Camry, F-150, Civic"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                  />
                </div>
                <div>
                  <label htmlFor="trim" className="block text-sm font-medium text-gray-700 mb-2">
                    Trim
                  </label>
                  <input
                    type="text"
                    id="trim"
                    name="trim"
                    placeholder="e.g., XLE, Sport, Limited"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                  />
                </div>
              </div>

              {/* Price and Mileage (Side by Side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                    Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    required
                    min="0"
                    step="0.01"
                    placeholder="e.g., 25000"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label htmlFor="mileage" className="block text-sm font-medium text-gray-700 mb-2">
                    Mileage <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="mileage"
                    name="mileage"
                    required
                    min="0"
                    placeholder="e.g., 50000"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>

              {/* Condition and Fuel Type (Side by Side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="condition" className="block text-sm font-medium text-gray-700 mb-2">
                    Condition
                  </label>
                  <select
                    id="condition"
                    name="condition"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                  >
                    <option value="">Select condition</option>
                    <option value="Excellent">Excellent</option>
                    <option value="Very Good">Very Good</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="New">New</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="fuelType" className="block text-sm font-medium text-gray-700 mb-2">
                    Fuel Type
                  </label>
                  <select
                    id="fuelType"
                    name="fuelType"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                  >
                    <option value="">Select fuel type</option>
                    <option value="Gasoline">Gasoline</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Plug-in Hybrid">Plug-in Hybrid</option>
                  </select>
                </div>
              </div>

              {/* Exterior Color and Interior Color (Side by Side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="exteriorColor" className="block text-sm font-medium text-gray-700 mb-2">
                    Exterior Color <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="exteriorColor"
                    name="exteriorColor"
                    required
                    placeholder="e.g., Black, White, Silver"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                  />
                </div>
                <div>
                  <label htmlFor="interiorColor" className="block text-sm font-medium text-gray-700 mb-2">
                    Interior Color <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="interiorColor"
                    name="interiorColor"
                    required
                    placeholder="e.g., Black, Beige, Gray"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                  />
                </div>
              </div>

              {/* Transmission */}
              <div>
                <label htmlFor="transmission" className="block text-sm font-medium text-gray-700 mb-2">
                  Transmission <span className="text-red-500">*</span>
                </label>
                <select
                  id="transmission"
                  name="transmission"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
                >
                  <option value="">Select transmission</option>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                  <option value="CVT">CVT</option>
                  <option value="Semi-Automatic">Semi-Automatic</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  required
                  rows={4}
                  placeholder="Enter a brief description of the car..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none text-gray-900"
                ></textarea>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Adding..." : "Add Car"}
              </button>
            </div>
          </form>
        </div>
    </div>
  );
}
