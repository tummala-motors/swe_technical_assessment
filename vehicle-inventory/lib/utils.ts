import { Vehicle } from "@/types/vehicle";

export function getVehicleDetailUrl(vehicle: Vehicle): string {
  return `/vehicles/${vehicle.id}`;
}
