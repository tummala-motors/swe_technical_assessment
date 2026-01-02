export type VehicleListItem = {
    number: number;
    vin: string;
    manufacturer: string;
    model: string;
    listing_path: string;
    image_url?: string | null;
    image_urls?: string[];
    description?: string | null;
  };
  
  export type VehicleDetail = {
    vin: string;
    manufacturer: string;
    model: string;
    description: string;
    image_urls: string[];
  };
  
  export type VehicleCreate = {
    vin: string;
    manufacturer: string;
    model: string;
    description: string;
    image_urls: string[];
  };

  export class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
      super(message);
      this.status = status;
    }
  }
  
  const BASE = process.env.NEXT_PUBLIC_API_BASE_URL;
  
  if (!BASE) {
    console.warn("NEXT_PUBLIC_API_BASE_URL is not set");
  }
  
  async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });
  
    if (!res.ok) {
      let msg = `Request failed: ${res.status}`;
      try {
        const data = await res.json();
        msg = data?.detail || msg;
      } catch {}
      throw new ApiError(res.status, msg);
    }
  
    return res.json() as Promise<T>;
  }
  
  export const api = {
    listVehicles: () => apiFetch<VehicleListItem[]>("/vehicles"),
    getVehicle: (vin: string) => apiFetch<VehicleDetail>(`/vehicles/${encodeURIComponent(vin)}`),
    createVehicle: (payload: VehicleCreate) =>
      apiFetch<VehicleDetail>("/vehicles", { method: "POST", body: JSON.stringify(payload) }),
  };
  