import { supabase } from './supabase';
import { Vehicle } from '@/types/vehicle';

/**
 * Fetch all vehicles from Supabase
 */
export async function fetchVehicles(): Promise<Vehicle[]> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching vehicles:', error);
    throw error;
  }

  // Transform database column names to match Vehicle interface
  return data.map((vehicle) => ({
    id: vehicle.id,
    vehicleId: vehicle['Vehicle ID'],
    dealerName: vehicle['DealerName'],
    vin: vehicle['VIN'],
    year: vehicle['Year'],
    make: vehicle['Make'],
    model: vehicle['Model'],
    trim: vehicle['Trim'],
    price: parseFloat(vehicle['Price']),
    mileage: vehicle['Mileage'],
    condition: vehicle['Condition'],
    stockNumber: vehicle['Stock Number'],
    exteriorColor: vehicle['Exterior Color'],
    interiorColor: vehicle['Interior Color'],
    transmission: vehicle['Transmission'],
    // PhotoURLs is comma-separated string in CSV, convert to array
    photoURLs: vehicle['PhotoURLs'] ? vehicle['PhotoURLs'].split(',').map((url: string) => url.trim()) : [],
    description: vehicle['WebAdDescription'],
    vdp: vehicle['VDP'],
    fuelType: vehicle['Fuel Type'],
    equipments: vehicle['Equipments'],
    i1: vehicle['i1'],
    i2: vehicle['i2'],
    i3: vehicle['i3'],
  }));
}

/**
 * Fetch a single vehicle by ID
 */
export async function fetchVehicleById(id: string): Promise<Vehicle | null> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching vehicle:', error);
    return null;
  }

  if (!data) return null;

  // Transform database column names to match Vehicle interface
  return {
    id: data.id,
    vehicleId: data['Vehicle ID'],
    dealerName: data['DealerName'],
    vin: data['VIN'],
    year: data['Year'],
    make: data['Make'],
    model: data['Model'],
    trim: data['Trim'],
    price: parseFloat(data['Price']),
    mileage: data['Mileage'],
    condition: data['Condition'],
    stockNumber: data['Stock Number'],
    exteriorColor: data['Exterior Color'],
    interiorColor: data['Interior Color'],
    transmission: data['Transmission'],
    // PhotoURLs is comma-separated string in CSV, convert to array
    photoURLs: data['PhotoURLs'] ? data['PhotoURLs'].split(',').map((url: string) => url.trim()) : [],
    description: data['WebAdDescription'],
    vdp: data['VDP'],
    fuelType: data['Fuel Type'],
    equipments: data['Equipments'],
    i1: data['i1'],
    i2: data['i2'],
    i3: data['i3'],
  };
}

/**
 * Add a new vehicle to Supabase
 */
export async function addVehicle(vehicle: Partial<Vehicle>): Promise<Vehicle | null> {
  // Transform Vehicle interface to database column names (matching CSV headers)
  const dbVehicle = {
    'Vehicle ID': vehicle.vehicleId,
    'DealerName': vehicle.dealerName,
    'VIN': vehicle.vin,
    'Year': vehicle.year,
    'Make': vehicle.make,
    'Model': vehicle.model,
    'Trim': vehicle.trim,
    'Price': vehicle.price,
    'Mileage': vehicle.mileage,
    'Condition': vehicle.condition,
    'Stock Number': vehicle.stockNumber,
    'Exterior Color': vehicle.exteriorColor,
    'Interior Color': vehicle.interiorColor,
    'Transmission': vehicle.transmission,
    // Convert array back to comma-separated string for database
    'PhotoURLs': vehicle.photoURLs ? vehicle.photoURLs.join(',') : '',
    'WebAdDescription': vehicle.description,
    'VDP': vehicle.vdp,
    'Fuel Type': vehicle.fuelType,
    'Equipments': vehicle.equipments,
    'i1': vehicle.i1,
    'i2': vehicle.i2,
    'i3': vehicle.i3,
  };

  const { data, error } = await supabase
    .from('vehicles')
    .insert([dbVehicle])
    .select()
    .single();

  if (error) {
    console.error('Error adding vehicle:', error);
    throw error;
  }

  // Transform back to Vehicle interface
  return {
    id: data.id,
    vehicleId: data['Vehicle ID'],
    dealerName: data['DealerName'],
    vin: data['VIN'],
    year: data['Year'],
    make: data['Make'],
    model: data['Model'],
    trim: data['Trim'],
    price: parseFloat(data['Price']),
    mileage: data['Mileage'],
    condition: data['Condition'],
    stockNumber: data['Stock Number'],
    exteriorColor: data['Exterior Color'],
    interiorColor: data['Interior Color'],
    transmission: data['Transmission'],
    // PhotoURLs is comma-separated string in CSV, convert to array
    photoURLs: data['PhotoURLs'] ? data['PhotoURLs'].split(',').map((url: string) => url.trim()) : [],
    description: data['WebAdDescription'],
    vdp: data['VDP'],
    fuelType: data['Fuel Type'],
    equipments: data['Equipments'],
    i1: data['i1'],
    i2: data['i2'],
    i3: data['i3'],
  };
}

