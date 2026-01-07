import VehicleDetailPage from "@/components/VehicleDetailPage";

interface VehicleDetailPageProps {
  params: Promise<{
    vehicleId: string;
  }>;
}

export default async function Page({ params }: VehicleDetailPageProps) {
  const { vehicleId } = await params;
  return <VehicleDetailPage vehicleId={vehicleId} />;
}
