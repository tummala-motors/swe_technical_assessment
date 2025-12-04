export interface Vehicle {
  id: string;
  vehicleId?: string; // Original Vehicle ID from CSV
  dealerName?: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim?: string;
  price: number;
  mileage: number;
  condition?: string;
  stockNumber: string;
  exteriorColor: string;
  interiorColor: string;
  transmission?: string;
  photoURLs: string[];
  description?: string; // WebAdDescription from CSV
  vdp?: string; // Vehicle Detail Page URL
  fuelType?: string;
  equipments?: string; // Comma-separated list of equipment
  i1?: string; // Additional image field
  i2?: string; // Additional image field
  i3?: string; // Additional image field
}
