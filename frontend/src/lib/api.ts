import { Vehicle, VehicleListItem } from "./models";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * Paginated response structure
 */
export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

/**
 * Filter options structure
 */
export interface FilterOptions {
  makes: string[];
  models: string[];
  years: number[];
}

/**
 * Fetches a list of vehicles (minimal fields: vehicle_id and vin)
 * Supports optional query parameters for filtering and pagination
 */
export async function getVehicles(params?: {
  vin?: string;
  vehicle_id?: string;
  make?: string;
  model?: string;
  year?: number;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<VehicleListItem>> {
  const queryParams = new URLSearchParams();
  if (params?.vin) queryParams.append("vin", params.vin);
  if (params?.vehicle_id) queryParams.append("vehicle_id", params.vehicle_id);
  if (params?.make) queryParams.append("make", params.make);
  if (params?.model) queryParams.append("model", params.model);
  if (params?.year) queryParams.append("year", params.year.toString());
  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.page_size) queryParams.append("page_size", params.page_size.toString());

  const url = `${API_BASE_URL}/getVehiclesInfoTable${
    queryParams.toString() ? `?${queryParams.toString()}` : ""
  }`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch vehicles: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetches complete vehicle details by vehicle_id
 */
export async function getVehicleById(vehicleId: string): Promise<Vehicle> {
  const response = await fetch(`${API_BASE_URL}/getVehicleInfo/${vehicleId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch vehicle: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Creates a new vehicle entry
 */
export async function createVehicle(vehicleData: Partial<Vehicle>): Promise<Vehicle> {
  const response = await fetch(`${API_BASE_URL}/uploadVehicleInfo`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(vehicleData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail || `Failed to create vehicle: ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Fetches distinct filter options (make, model, year) for filtering vehicles
 */
export async function getFilterOptions(): Promise<FilterOptions> {
  const response = await fetch(`${API_BASE_URL}/getFilterOptions`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch filter options: ${response.statusText}`);
  }

  return response.json();
}
