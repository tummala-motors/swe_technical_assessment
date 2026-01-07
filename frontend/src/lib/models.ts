/**
 * Vehicle model matching the Django Vehicle model structure
 * This interface represents a complete vehicle record from the backend API
 */
export interface Vehicle {
  vehicle_id: string; // UUID
  dealer_name: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string | null;
  price: number;
  mileage: number | null;
  condition: string | null;
  stock_number: string;
  exterior_color: string;
  interior_color: string;
  transmission: string | null;
  photo_urls: string; // Comma-separated list of photo URLs
  web_ad_description: string;
  vdp: string | null; // URL
  fuel_type: string | null;
  equipments: string | null; // Comma-separated list of equipment/features
  i1: string | null; // URL
  i2: string | null; // URL
  i3: string | null; // URL
  created_at: string; // ISO datetime string
  updated_at: string; // ISO datetime string
}

/**
 * Vehicle list item - minimal fields for list views
 */
export interface VehicleListItem {
  vehicle_id: string;
  vin: string;
}

/**
 * Helper function to parse comma-separated photo URLs into an array
 */
export function parsePhotoUrls(photoUrls: string): string[] {
  if (!photoUrls || photoUrls.trim() === "") {
    return [];
  }
  return photoUrls.split(",").map((url) => url.trim()).filter((url) => url.length > 0);
}

/**
 * Helper function to parse comma-separated equipment list into an array
 */
export function parseEquipments(equipments: string | null): string[] {
  if (!equipments || equipments.trim() === "") {
    return [];
  }
  return equipments.split(",").map((item) => item.trim()).filter((item) => item.length > 0);
}

/**
 * Helper function to format price as currency
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Helper function to format mileage with commas
 */
export function formatMileage(mileage: number | null): string {
  if (mileage === null) {
    return "N/A";
  }
  return new Intl.NumberFormat("en-US").format(mileage);
}
