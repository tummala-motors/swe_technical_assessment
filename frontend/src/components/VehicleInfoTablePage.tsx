"use client";

import {
  Container,
  Title,
  Text,
  Table,
  Button,
  Paper,
  Group,
  Alert,
  Grid,
  Image,
  Loader,
  Stack,
  Box,
  Select,
  Pagination,
  Flex,
  ScrollArea,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import React, { useEffect, useState, Fragment } from "react";
import { useRouter } from "next/navigation";
import { getVehicles, getVehicleById, getFilterOptions, PaginatedResponse, FilterOptions } from "@/lib/api";
import { VehicleListItem, Vehicle, parsePhotoUrls, formatPrice } from "@/lib/models";
import {
  Car,
  Sofa,
  Fuel,
  Leaf,
  Zap,
} from "lucide-react";

// Color name to hex mapping
const colorMap: Record<string, string> = {
  black: "#000000",
  white: "#FFFFFF",
  gray: "#808080",
  grey: "#808080",
  silver: "#C0C0C0",
  brown: "#8B4513",
  beige: "#F5F5DC",
  yellow: "#FFFF00",
  red: "#FF0000",
  blue: "#0000FF",
  green: "#008000",
  orange: "#FFA500",
  purple: "#800080",
  pink: "#FFC0CB",
  gold: "#FFD700",
  tan: "#D2B48C",
  burgundy: "#800020",
  navy: "#000080",
};

// Helper function to get color hex from color name
function getColorHex(colorName: string): string {
  const normalized = colorName.toLowerCase().split("/")[0].trim();
  return colorMap[normalized] || "#808080"; // Default to gray if not found
}

// Helper function to get transmission abbreviation
function getTransmissionAbbr(transmission: string | null): string {
  if (!transmission) return "N/A";
  const lower = transmission.toLowerCase();
  if (lower.includes("automatic") || lower.includes("auto")) return "AT";
  if (lower.includes("manual")) return "MT";
  return transmission;
}

// Helper function to check if transmission is automatic
function isAutomatic(transmission: string | null): boolean {
  if (!transmission) return false;
  const lower = transmission.toLowerCase();
  return lower.includes("automatic") || lower.includes("auto");
}

// Fuel type icon mapping
function getFuelIcon(fuelType: string | null) {
  if (!fuelType) return null;
  const lower = fuelType.toLowerCase();
  if (lower.includes("hybrid")) {
    return <Leaf size={20} color="#22c55e" />;
  }
  if (lower.includes("electric")) {
    return <Zap size={20} color="#3b82f6" />;
  }
  return <Fuel size={20} color="#ef4444" />;
}

export default function VehicleInfoTablePage() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<VehicleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [vehicleDetails, setVehicleDetails] = useState<Record<string, Vehicle>>({});
  const [loadingDetails, setLoadingDetails] = useState<Record<string, boolean>>({});
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Filter state
  const [selectedMake, setSelectedMake] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    makes: [],
    models: [],
    years: [],
  });
  const [loadingFilters, setLoadingFilters] = useState(true);

  // Fetch filter options on mount
  useEffect(() => {
    async function fetchFilterOptions() {
      try {
        setLoadingFilters(true);
        const options = await getFilterOptions();
        setFilterOptions(options);
      } catch (err) {
        notifications.show({
          title: "Error",
          message: "Failed to load filter options",
          color: "red",
        });
      } finally {
        setLoadingFilters(false);
      }
    }
    fetchFilterOptions();
  }, []);

  // Fetch vehicles when filters or pagination change
  useEffect(() => {
    async function fetchVehicles() {
      // Show loading notification
      const notificationId = notifications.show({
        id: "loading-vehicles",
        title: "Loading vehicles",
        message: "Please wait while we fetch the vehicle data...",
        loading: true,
        autoClose: false,
        withCloseButton: false,
      });

      try {
        setLoading(true);
        setError(null);
        const params: {
          page: number;
          page_size: number;
          make?: string;
          model?: string;
          year?: number;
        } = {
          page,
          page_size: pageSize,
        };
        
        if (selectedMake) params.make = selectedMake;
        if (selectedModel) params.model = selectedModel;
        if (selectedYear) params.year = parseInt(selectedYear);
        
        const data: PaginatedResponse<VehicleListItem> = await getVehicles(params);
        setVehicles(data.results);
        setTotalCount(data.count);
        setTotalPages(data.total_pages);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load vehicles"
        );
      } finally {
        setLoading(false);
        // Close the loading notification
        notifications.hide("loading-vehicles");
      }
    }

    fetchVehicles();
  }, [page, pageSize, selectedMake, selectedModel, selectedYear]);

  const handleViewDetails = async (vehicleId: string) => {
    if (expandedId === vehicleId) {
      // Collapse if already expanded
      setExpandedId(null);
      return;
    }

    // Expand the row
    setExpandedId(vehicleId);

    // Fetch details if not already cached
    if (!vehicleDetails[vehicleId]) {
      setLoadingDetails((prev) => ({ ...prev, [vehicleId]: true }));
      try {
        const details = await getVehicleById(vehicleId);
        setVehicleDetails((prev) => ({ ...prev, [vehicleId]: details }));
      } catch (err) {
        notifications.show({
          title: "Error",
          message: "Failed to load vehicle details",
          color: "red",
        });
      } finally {
        setLoadingDetails((prev) => ({ ...prev, [vehicleId]: false }));
      }
    }
  };

  const handleFilterChange = () => {
    // Reset to page 1 when filters change
    setPage(1);
  };


  const rows = vehicles.map((vehicle, index) => {
    const details = vehicleDetails[vehicle.vehicle_id];
    const isLoading = loadingDetails[vehicle.vehicle_id];
    const isExpanded = expandedId === vehicle.vehicle_id;
    const photoUrls = details ? parsePhotoUrls(details.photo_urls) : [];
    // Left image: i1 if available, otherwise photoUrls[0]
    const leftImage = details?.i1 || (photoUrls.length > 0 ? photoUrls[0] : null);
    // Right image: i1 if available, otherwise photoUrls[1]
    const rightImage = details?.i2 || (photoUrls.length > 1 ? photoUrls[1] : null);
    
    // Calculate row number based on current page
    const rowNumber = (page - 1) * pageSize + index + 1;

    return (
      <Fragment key={vehicle.vehicle_id}>
         <Table.Tr
           style={{
             backgroundColor: "#FFFFFF",
             borderRadius: "8px",
           }}
         >
           <Table.Td 
             fw={600} 
             c="dark"
             p={{ base: "xs", sm: "md" }}
             style={{
               borderTop: "1px solid #F3F4F6",
               borderBottom: "1px solid #F3F4F6",
               borderLeft: "1px solid #F3F4F6",
               borderTopLeftRadius: "8px",
               borderBottomLeftRadius: "8px",
             }}
             w={{ base: 50, sm: "auto" }}
           >
             <Text size={{ base: "xs", sm: "sm" }}>{rowNumber}</Text>
           </Table.Td>
           <Table.Td 
             style={{ 
               fontFamily: "monospace",
               borderTop: "1px solid #F3F4F6",
               borderBottom: "1px solid #F3F4F6",
             }} 
             fw={500} 
             c="dark"
             p={{ base: "xs", sm: "md" }}
           >
             <Text size={{ base: "xs", sm: "sm" }} style={{ wordBreak: "break-all" }}>
               {vehicle.vin}
             </Text>
           </Table.Td>
            <Table.Td
              p={{ base: "xs", sm: "md" }}
              style={{
                borderTop: "1px solid #F3F4F6",
                borderBottom: "1px solid #F3F4F6",
                borderRight: "1px solid #F3F4F6",
                borderTopRightRadius: "8px",
                borderBottomRightRadius: "8px",
              }}
              w={{ base: 150, sm: 200 }}
            >
              <Group gap="xs" wrap="nowrap">
                <Text
                  size={{ base: "xs", sm: "sm" }}
                  c="#C1121F"
                  fw={600}
                  style={{ cursor: "pointer", whiteSpace: "nowrap" }}
                  onClick={() => handleViewDetails(vehicle.vehicle_id)}
                >
                  {isExpanded ? "Hide" : "View"}
                </Text>
                <Text size={{ base: "xs", sm: "sm" }} c="dimmed" style={{ whiteSpace: "nowrap" }}>|</Text>
                <Text
                  size={{ base: "xs", sm: "sm" }}
                  c="#C1121F"
                  fw={600}
                  style={{ cursor: "pointer", whiteSpace: "nowrap" }}
                  onClick={() => router.push(`/vehicles/${vehicle.vehicle_id}`)}
                >
                  Preview
                </Text>
              </Group>
            </Table.Td>
         </Table.Tr>
        {isExpanded && (
          <Table.Tr>
            <Table.Td 
              colSpan={3} 
              p={{ base: "md", sm: "xl" }}
              style={{
                backgroundColor: "#f9fafb",
              }}
            >
              {isLoading ? (
                <Group justify="center" p={{ base: "md", sm: "xl" }}>
                  <Loader size={{ base: "sm", sm: "md" }} />
                  <Text size={{ base: "sm", sm: "md" }}>Loading vehicle details...</Text>
                </Group>
              ) : details ? (
                <Grid gutter={{ base: "xs", sm: "md" }}>
                  {/* Left Column: First Image + Details */}
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <Stack gap={{ base: "sm", sm: "md" }}>
                      {/* First Image - i1 or photoUrls[0] */}
                      {leftImage && (
                        <Image
                          src={leftImage}
                          alt={`${details.year} ${details.make} ${details.model}`}
                          radius="md"
                          fit="cover"
                          style={{ maxHeight: "300px", width: "100%" }}
                        />
                      )}

                      {/* Details */}
                      <Stack gap="xs">
                        {/* Year Make Model */}
                        <Text size={{ base: "lg", sm: "xl" }} fw={700} c="dark">
                          {details.year} {details.make} {details.model}
                        </Text>

                        {/* Trim */}
                        {details.trim && (
                          <Text size={{ base: "sm", sm: "md" }} c="dimmed">
                            {details.trim}
                          </Text>
                        )}

                        {/* Interior, Exterior, and Price */}
                        <Stack gap="xs">
                          <Group gap={{ base: "sm", sm: "md" }} wrap="wrap">
                            <Group gap="xs">
                              <Text size={{ base: "xs", sm: "sm" }} c="dimmed">Interior:</Text>
                              <Box
                                style={{
                                  width: 16,
                                  height: 16,
                                  borderRadius: "50%",
                                  backgroundColor: getColorHex(details.interior_color),
                                  border: "1px solid #ddd",
                                }}
                              />
                            </Group>
                            <Group gap="xs">
                              <Text size={{ base: "xs", sm: "sm" }} c="dimmed">Exterior:</Text>
                              <Box
                                style={{
                                  width: 16,
                                  height: 16,
                                  borderRadius: "50%",
                                  backgroundColor: getColorHex(details.exterior_color),
                                  border: "1px solid #ddd",
                                }}
                              />
                            </Group>
                          </Group>
                          <Text size={{ base: "md", sm: "lg" }} fw={600} c="dark">
                            {formatPrice(details.price)}
                          </Text>
                        </Stack>

                        {/* Transmission and Fuel */}
                        <Group gap={{ base: "xs", sm: "md" }} wrap="wrap">
                          {details.transmission && (
                            <Text
                              size={{ base: "xs", sm: "sm" }}
                              fw={500}
                              c="dark"
                              style={{
                                fontFamily: isAutomatic(details.transmission)
                                  ? "monospace"
                                  : "serif",
                                fontStyle: isAutomatic(details.transmission)
                                  ? "normal"
                                  : "italic",
                              }}
                            >
                              Transmission: {getTransmissionAbbr(details.transmission)}
                            </Text>
                          )}
                          {details.fuel_type && (
                            <Group gap="xs">
                              <Text size={{ base: "xs", sm: "sm" }} c="dark" fw={500}>Fuel:</Text>
                              {getFuelIcon(details.fuel_type)}
                              <Text size={{ base: "xs", sm: "sm" }} c="dark">{details.fuel_type}</Text>
                            </Group>
                          )}
                        </Group>

                        {/* Stock Number and Dealer Name */}
                        <Group gap={{ base: "xs", sm: "md" }} mt="xs" wrap="wrap">
                          {details.stock_number && (
                            <Group gap="xs">
                              <Text size={{ base: "xs", sm: "sm" }} c="dimmed" fw={500}>Stock #:</Text>
                              <Text size={{ base: "xs", sm: "sm" }} c="dark" fw={600}>{details.stock_number}</Text>
                            </Group>
                          )}
                          {details.dealer_name && (
                            <Group gap="xs">
                              <Text size={{ base: "xs", sm: "sm" }} c="dimmed" fw={500}>Dealer:</Text>
                              <Text size={{ base: "xs", sm: "sm" }} c="dark" fw={600}>{details.dealer_name}</Text>
                            </Group>
                          )}
                        </Group>
                      </Stack>
                    </Stack>
                  </Grid.Col>

                  {/* Right Column: Second Image - i1 or photoUrls[1] */}
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    {rightImage && (
                      <Image
                        src={rightImage}
                        alt={photoUrls.length > 1 ? photoUrls[1] : `${details.year} ${details.make} ${details.model}`}
                        radius="md"
                        fit="cover"
                        style={{ maxHeight: "400px", width: "100%" }}
                      />
                    )}
                  </Grid.Col>
                </Grid>
              ) : (
                <Text c="red" ta="center" p={{ base: "md", sm: "xl" }} size={{ base: "sm", sm: "md" }}>
                  Failed to load vehicle details
                </Text>
              )}
            </Table.Td>
          </Table.Tr>
        )}
      </Fragment>
    );
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
      }}
    >
      <Container size="xl" py={{ base: "md", sm: "xl" }} px={{ base: "xs", sm: "md" }}>
        <Stack gap="md" mb={{ base: "md", sm: "xl" }}>
          <div>
            <Title order={1} mb="xs" c="dark" size={{ base: "h2", sm: "h1" }}>
              Vehicle Inventory
            </Title>
            <Text c="dimmed" size={{ base: "sm", sm: "lg" }}>
              Manage and view all vehicles in the dealership inventory
            </Text>
          </div>
        </Stack>

        <Paper 
          shadow="xl" 
          p={{ base: "md", sm: "xl" }}
          radius="sm"
          mb="md"
          style={{ 
            backgroundColor: "#FFFFFF",
            borderRadius: "6px"
          }}
        >
          <Stack gap={{ base: "md", sm: "lg" }}>
            <Grid gutter={{ base: "xs", sm: "md" }}>
              <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                <Select
                  label="Make"
                  placeholder="All Makes"
                  data={filterOptions.makes.map((make) => ({ value: make, label: make }))}
                  value={selectedMake}
                  onChange={(value) => {
                    setSelectedMake(value);
                    handleFilterChange();
                  }}
                  clearable
                  searchable
                  allowDeselect
                  disabled={loadingFilters}
                  size={{ base: "sm", sm: "md" }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                <Select
                  label="Model"
                  placeholder="All Models"
                  data={filterOptions.models.map((model) => ({ value: model, label: model }))}
                  value={selectedModel}
                  onChange={(value) => {
                    setSelectedModel(value);
                    handleFilterChange();
                  }}
                  clearable
                  searchable
                  allowDeselect
                  disabled={loadingFilters}
                  size={{ base: "sm", sm: "md" }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                <Select
                  label="Year"
                  placeholder="All Years"
                  data={filterOptions.years.map((y) => ({ value: y.toString(), label: y.toString() }))}
                  value={selectedYear}
                  onChange={(value) => {
                    setSelectedYear(value);
                    handleFilterChange();
                  }}
                  clearable
                  searchable
                  allowDeselect
                  disabled={loadingFilters}
                  size={{ base: "sm", sm: "md" }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                <Flex align="flex-end" h="100%">
                  <Button
                    fullWidth
                    size="md"
                    radius="md"
                    onClick={() => router.push("/create")}
                    style={{ 
                      fontWeight: 600, 
                      backgroundColor: "#C1121F", 
                      color: "#FFFFFF",
                      borderRadius: "8px"
                    }}
                  >
                    Add New Vehicle
                  </Button>
                </Flex>
              </Grid.Col>
            </Grid>
          </Stack>
        </Paper>

        <Paper 
          shadow="xl" 
          p={{ base: "md", sm: "xl" }}
          radius="sm"
          style={{ 
            backgroundColor: "#FFFFFF",
            borderRadius: "6px"
          }}
        >

        {loading ? (
          <Text ta="center" py="xl" c="dark">
            Loading...
          </Text>
        ) : error ? (
          <Alert color="red" title="Error loading vehicles">
            {error}
          </Alert>
        ) : vehicles.length > 0 ? (
          <ScrollArea type="scroll" offsetScrollbars>
            <Table 
              style={{
                borderCollapse: "separate",
                borderSpacing: "0 8px",
                minWidth: "100%",
              }}
            >
              <Table.Thead>
                <Table.Tr>
                  <Table.Th 
                    c="dark" 
                    fw={600}
                    p={{ base: "xs", sm: "md" }}
                    style={{ 
                      paddingBottom: "16px",
                      borderBottom: "1px solid #E5E7EB",
                    }}
                    w={{ base: 50, sm: "auto" }}
                  >
                    #
                  </Table.Th>
                  <Table.Th 
                    c="dark" 
                    fw={600}
                    p={{ base: "xs", sm: "md" }}
                    style={{ 
                      paddingBottom: "16px",
                      borderBottom: "1px solid #E5E7EB"
                    }}
                  >
                    VIN
                  </Table.Th>
                  <Table.Th 
                    c="dark" 
                    fw={600}
                    p={{ base: "xs", sm: "md" }}
                    style={{ 
                      paddingBottom: "16px",
                      borderBottom: "1px solid #E5E7EB",
                    }}
                    w={{ base: 150, sm: 200 }}
                  >
                    Actions
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>{rows}</Table.Tbody>
            </Table>
          </ScrollArea>
        ) : (
          <Text c="#6B7280" ta="center" py="xl" size={{ base: "sm", sm: "md" }}>
            No vehicles found. Add your first vehicle to get started.
          </Text>
        )}
        
        {!loading && !error && vehicles.length > 0 && (
          <Stack gap="md" mt={{ base: "md", sm: "xl" }}>
            <Flex 
              justify={{ base: "center", sm: "space-between" }} 
              align="center" 
              wrap="wrap" 
              gap={{ base: "sm", sm: "md" }}
              direction={{ base: "column", sm: "row" }}
            >
              <Group gap="xs" align="center" wrap="wrap" justify={{ base: "center", sm: "flex-start" }}>
                <Text size={{ base: "xs", sm: "sm" }} c="dimmed">
                  Show
                </Text>
                <Select
                  value={pageSize.toString()}
                  onChange={(value) => {
                    setPageSize(parseInt(value || "25"));
                    setPage(1);
                  }}
                  data={["10", "25", "50", "100"]}
                  style={{ width: 80 }}
                  size={{ base: "xs", sm: "sm" }}
                />
                <Text size={{ base: "xs", sm: "sm" }} c="dimmed">
                  per page
                </Text>
                <Text size={{ base: "xs", sm: "sm" }} c="dimmed" ml={{ base: 0, sm: "md" }}>
                  ({totalCount} total)
                </Text>
              </Group>
              <Pagination
                value={page}
                onChange={setPage}
                total={totalPages}
                size={{ base: "sm", sm: "md" }}
                radius="md"
              />
            </Flex>
          </Stack>
        )}
        </Paper>
      </Container>
    </div>
  );
}
