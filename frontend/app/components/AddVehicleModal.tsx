"use client";

import { useState, useRef } from "react";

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

interface AddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (vehicle: Vehicle) => void;
}

export default function AddVehicleModal({ isOpen, onClose, onSuccess }: AddVehicleModalProps) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    VIN: "",
    Make: "",
    Model: "",
    Year: "",
    Price: "",
    Mileage: "",
    "Exterior Color": "",
    "Interior Color": "",
    Transmission: "Automatic",
    "Fuel Type": "Gasoline",
    Trim: "",
    Condition: "Excellent",
    WebAdDescription: "",
    Equipments: "",
  });

  // VIN Validation: 17 characters for 1981+, 8-13 characters for pre-1981
  const validateVIN = (vin: string, year?: string): string | null => {
    if (!vin) return "VIN is required";
    
    const yearNum = year ? parseInt(year, 10) : null;
    const isPreModern = yearNum && yearNum < 1981;
    
    if (isPreModern) {
      // Pre-1981 vehicles: 8-13 characters
      if (vin.length < 8 || vin.length > 13) {
        return "VIN for pre-1981 vehicles must be 8-13 characters";
      }
      // Less strict validation for older VINs
      const oldVinRegex = /^[A-Za-z0-9]{8,13}$/;
      if (!oldVinRegex.test(vin)) return "VIN contains invalid characters";
    } else {
      // 1981+ vehicles: exactly 17 characters
      if (vin.length !== 17) {
        return "VIN must be exactly 17 characters (or 8-13 for pre-1981)";
      }
      const vinRegex = /^[A-HJ-NPR-Z0-9]{17}$/i;
      if (!vinRegex.test(vin)) return "VIN contains invalid characters (I, O, Q not allowed)";
    }
    return null;
  };

  // Year Validation
  const validateYear = (year: string): string | null => {
    if (!year) return "Year is required";
    const yearNum = parseInt(year, 10);
    const currentYear = new Date().getFullYear();
    if (isNaN(yearNum)) return "Year must be a number";
    if (yearNum < 1900 || yearNum > currentYear + 1) return `Year must be between 1900 and ${currentYear + 1}`;
    return null;
  };

  // Price Validation
  const validatePrice = (price: string): string | null => {
    if (!price) return "Price is required";
    const priceNum = parseFloat(price);
    if (isNaN(priceNum)) return "Price must be a number";
    if (priceNum <= 0) return "Price must be greater than 0";
    if (priceNum > 10000000) return "Price seems too high";
    return null;
  };

  // Mileage Validation
  const validateMileage = (mileage: string): string | null => {
    if (!mileage) return "Mileage is required";
    const mileageNum = parseFloat(mileage);
    if (isNaN(mileageNum)) return "Mileage must be a number";
    if (mileageNum < 0) return "Mileage cannot be negative";
    if (mileageNum > 1000000) return "Mileage seems too high";
    return null;
  };

  // Validate all fields
  const validateField = (name: string, value: string): string | null => {
    switch (name) {
      case "VIN": return validateVIN(value, formData.Year);
      case "Make": return !value.trim() ? "Make is required" : null;
      case "Model": return !value.trim() ? "Model is required" : null;
      case "Year": return validateYear(value);
      case "Price": return validatePrice(value);
      case "Mileage": return validateMileage(value);
      case "WebAdDescription": return !value.trim() ? "Description is required" : (value.length < 20 ? "Description must be at least 20 characters" : null);
      case "Equipments": return !value.trim() ? "Features & Equipment is required" : null;
      default: return null;
    }
  };

  const validateAllFields = (): boolean => {
    const errors: Record<string, string> = {};
    const requiredFields = ["VIN", "Make", "Model", "Year", "Price", "Mileage", "WebAdDescription", "Equipments"];
    
    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field as keyof typeof formData]);
      if (error) errors[field] = error;
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Validate on change if field was already touched
    if (touched[name]) {
      const error = validateField(name, value);
      setFieldErrors((prev) => ({
        ...prev,
        [name]: error || "",
      }));
    }
    
    // Re-validate VIN when year changes (VIN length requirements depend on year)
    if (name === "Year" && touched["VIN"] && formData.VIN) {
      const vinError = validateVIN(formData.VIN, value);
      setFieldErrors((prev) => ({
        ...prev,
        VIN: vinError || "",
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setFieldErrors((prev) => ({
      ...prev,
      [name]: error || "",
    }));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files: FileList) => {
    setUploading(true);
    setError(null);

    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    try {
      const response = await fetch("http://127.0.0.1:5000/api/upload-images", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to upload images");
      }

      if (data.urls && data.urls.length > 0) {
        setUploadedImages((prev) => [...prev, ...data.urls]);
      }

      if (data.errors && data.errors.length > 0) {
        setError(data.errors.join(", "));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload images");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    if (!validateAllFields()) {
      setError("Please fix the errors below");
      return;
    }

    if (uploadedImages.length === 0) {
      setError("Please upload at least one image");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Debug: Log raw form value
      console.log("🔍 Raw Price from form:", formData.Price);
      console.log("🔍 Type:", typeof formData.Price);
      
      const priceValue = formData.Price ? parseInt(formData.Price, 10) : null;
      console.log("🔍 Converted Price:", priceValue);

      const payload = {
        ...formData,
        VIN: formData.VIN.toUpperCase(), // Always store VIN in uppercase
        Year: formData.Year ? parseInt(formData.Year, 10) : null,
        Price: priceValue,
        Mileage: formData.Mileage ? parseInt(formData.Mileage, 10) : null,
        PhotoURLs: uploadedImages.join(","),
        i1: uploadedImages[0] || null,
      };

      console.log("📤 Full payload being sent:", JSON.stringify(payload, null, 2));

      const response = await fetch("http://127.0.0.1:5000/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to add vehicle");
      }

      // Reset form
      setFormData({
        VIN: "", Make: "", Model: "", Year: "", Price: "", Mileage: "",
        "Exterior Color": "", "Interior Color": "", Transmission: "Automatic",
        "Fuel Type": "Gasoline", Trim: "", Condition: "Excellent",
        WebAdDescription: "", Equipments: "",
      });
      setUploadedImages([]);
      onSuccess(data as Vehicle);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      VIN: "", Make: "", Model: "", Year: "", Price: "", Mileage: "",
      "Exterior Color": "", "Interior Color": "", Transmission: "Automatic",
      "Fuel Type": "Gasoline", Trim: "", Condition: "Excellent",
      WebAdDescription: "", Equipments: "",
    });
    setUploadedImages([]);
    setError(null);
    setFieldErrors({});
    setTouched({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-8 border-b border-neutral-100">
          <div>
            <h2 className="text-2xl font-semibold text-[#0a0a0a]">Add New Vehicle</h2>
            <p className="text-sm text-neutral-500 mt-1">Fill in the details and upload images</p>
          </div>
          <button
            onClick={handleClose}
            className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center hover:bg-neutral-200 transition-colors"
          >
            <svg className="w-5 h-5 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto max-h-[calc(90vh-200px)]">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-start gap-3">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {/* Image Upload Section */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-neutral-700 mb-3">
              Vehicle Images <span className="text-red-500">*</span>
            </label>
            
            {/* Upload Area */}
            <div
              className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                dragActive
                  ? "border-[#0a0a0a] bg-neutral-50"
                  : "border-neutral-200 hover:border-neutral-300"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 border-2 border-neutral-200 border-t-[#0a0a0a] rounded-full animate-spin" />
                  <p className="text-neutral-600 font-medium">Uploading images...</p>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-neutral-600 font-medium mb-1">
                    Drag and drop images here
                  </p>
                  <p className="text-neutral-400 text-sm mb-4">or</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-[#0a0a0a] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-neutral-800 transition-colors"
                  >
                    Browse Files
                  </button>
                  <p className="text-neutral-400 text-xs mt-4">
                    Supported: JPG, PNG, GIF, WebP
                  </p>
                </>
              )}
            </div>

            {/* Uploaded Images Preview */}
            {uploadedImages.length > 0 && (
              <div className="mt-4">
                <p className="text-sm text-neutral-500 mb-3">
                  {uploadedImages.length} image{uploadedImages.length > 1 ? "s" : ""} uploaded
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {uploadedImages.map((url, index) => (
                    <div key={index} className="relative group aspect-video rounded-xl overflow-hidden bg-neutral-100">
                      <img
                        src={url}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {index === 0 && (
                        <span className="absolute top-2 left-2 bg-[#0a0a0a] text-white text-[10px] font-medium px-2 py-1 rounded-full">
                          Primary
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* VIN */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                VIN <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="VIN"
                value={formData.VIN}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={17}
                placeholder="e.g., 1HGCM82633A123456"
                className={`w-full border rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:ring-1 focus:outline-none transition-all uppercase ${
                  fieldErrors.VIN 
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500" 
                    : "border-neutral-200 focus:border-[#0a0a0a] focus:ring-[#0a0a0a]"
                }`}
              />
              {fieldErrors.VIN && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fieldErrors.VIN}
                </p>
              )}
              <p className="text-neutral-400 text-xs mt-1">
                {formData.VIN.length} characters 
                {formData.Year && parseInt(formData.Year, 10) < 1981 
                  ? " (8-13 required for pre-1981)" 
                  : " (17 required for 1981+)"}
              </p>
            </div>

            {/* Make */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Make <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="Make"
                value={formData.Make}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., Honda"
                className={`w-full border rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:ring-1 focus:outline-none transition-all ${
                  fieldErrors.Make 
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500" 
                    : "border-neutral-200 focus:border-[#0a0a0a] focus:ring-[#0a0a0a]"
                }`}
              />
              {fieldErrors.Make && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fieldErrors.Make}
                </p>
              )}
            </div>

            {/* Model */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Model <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="Model"
                value={formData.Model}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., Civic"
                className={`w-full border rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:ring-1 focus:outline-none transition-all ${
                  fieldErrors.Model 
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500" 
                    : "border-neutral-200 focus:border-[#0a0a0a] focus:ring-[#0a0a0a]"
                }`}
              />
              {fieldErrors.Model && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fieldErrors.Model}
                </p>
              )}
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Year <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="Year"
                value={formData.Year}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., 2024"
                min="1900"
                max={new Date().getFullYear() + 1}
                className={`w-full border rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:ring-1 focus:outline-none transition-all ${
                  fieldErrors.Year 
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500" 
                    : "border-neutral-200 focus:border-[#0a0a0a] focus:ring-[#0a0a0a]"
                }`}
              />
              {fieldErrors.Year && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fieldErrors.Year}
                </p>
              )}
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="Price"
                value={formData.Price}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., 25000"
                min="0"
                className={`w-full border rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:ring-1 focus:outline-none transition-all ${
                  fieldErrors.Price 
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500" 
                    : "border-neutral-200 focus:border-[#0a0a0a] focus:ring-[#0a0a0a]"
                }`}
              />
              {fieldErrors.Price && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fieldErrors.Price}
                </p>
              )}
            </div>

            {/* Mileage */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Mileage <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="Mileage"
                value={formData.Mileage}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., 15000"
                min="0"
                className={`w-full border rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:ring-1 focus:outline-none transition-all ${
                  fieldErrors.Mileage 
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500" 
                    : "border-neutral-200 focus:border-[#0a0a0a] focus:ring-[#0a0a0a]"
                }`}
              />
              {fieldErrors.Mileage && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fieldErrors.Mileage}
                </p>
              )}
            </div>

            {/* Trim */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Trim</label>
              <input
                type="text"
                name="Trim"
                value={formData.Trim}
                onChange={handleChange}
                placeholder="e.g., Sport Sedan 4D"
                className="w-full border border-neutral-200 rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] focus:outline-none transition-all"
              />
            </div>

            {/* Exterior Color */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Exterior Color</label>
              <input
                type="text"
                name="Exterior Color"
                value={formData["Exterior Color"]}
                onChange={handleChange}
                placeholder="e.g., White"
                className="w-full border border-neutral-200 rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] focus:outline-none transition-all"
              />
            </div>

            {/* Interior Color */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Interior Color</label>
              <input
                type="text"
                name="Interior Color"
                value={formData["Interior Color"]}
                onChange={handleChange}
                placeholder="e.g., Black"
                className="w-full border border-neutral-200 rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] focus:outline-none transition-all"
              />
            </div>

            {/* Transmission */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Transmission</label>
              <select
                name="Transmission"
                value={formData.Transmission}
                onChange={handleChange}
                className="w-full border border-neutral-200 rounded-xl px-4 py-3.5 text-[#0a0a0a] focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] focus:outline-none transition-all bg-white"
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
                <option value="CVT">CVT</option>
              </select>
            </div>

            {/* Fuel Type */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Fuel Type</label>
              <select
                name="Fuel Type"
                value={formData["Fuel Type"]}
                onChange={handleChange}
                className="w-full border border-neutral-200 rounded-xl px-4 py-3.5 text-[#0a0a0a] focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] focus:outline-none transition-all bg-white"
              >
                <option value="Gasoline">Gasoline</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            {/* Condition */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Condition</label>
              <select
                name="Condition"
                value={formData.Condition}
                onChange={handleChange}
                className="w-full border border-neutral-200 rounded-xl px-4 py-3.5 text-[#0a0a0a] focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] focus:outline-none transition-all bg-white"
              >
                <option value="Excellent">Excellent</option>
                <option value="Very Good">Very Good</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="WebAdDescription"
                value={formData.WebAdDescription}
                onChange={handleChange}
                onBlur={handleBlur}
                rows={4}
                placeholder="Enter a detailed description of the vehicle (minimum 20 characters)..."
                className={`w-full border rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:ring-1 focus:outline-none transition-all resize-none ${
                  fieldErrors.WebAdDescription 
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500" 
                    : "border-neutral-200 focus:border-[#0a0a0a] focus:ring-[#0a0a0a]"
                }`}
              />
              <div className="flex justify-between mt-1.5">
                {fieldErrors.WebAdDescription ? (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {fieldErrors.WebAdDescription}
                  </p>
                ) : (
                  <span />
                )}
                <p className="text-neutral-400 text-xs">{formData.WebAdDescription.length} characters</p>
              </div>
            </div>

            {/* Features & Equipment */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Features & Equipment <span className="text-red-500">*</span>
              </label>
              <textarea
                name="Equipments"
                value={formData.Equipments}
                onChange={handleChange}
                onBlur={handleBlur}
                rows={4}
                placeholder="List features and equipment (e.g., Leather Seats, Sunroof, Navigation, Bluetooth, Backup Camera, Heated Seats...)"
                className={`w-full border rounded-xl px-4 py-3.5 text-[#0a0a0a] placeholder-neutral-400 focus:ring-1 focus:outline-none transition-all resize-none ${
                  fieldErrors.Equipments 
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500" 
                    : "border-neutral-200 focus:border-[#0a0a0a] focus:ring-[#0a0a0a]"
                }`}
              />
              {fieldErrors.Equipments && (
                <p className="text-red-500 text-xs flex items-center gap-1 mt-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fieldErrors.Equipments}
                </p>
              )}
              <p className="text-neutral-400 text-xs mt-1.5">Separate features with commas</p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-4 mt-8 pt-8 border-t border-neutral-100">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-[#0a0a0a] px-6 py-4 rounded-xl font-medium transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploading || uploadedImages.length === 0}
              className="flex-1 bg-[#0a0a0a] hover:bg-neutral-800 text-white px-6 py-4 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Adding...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Vehicle
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
