"use client";

import {
  Container,
  Title,
  Text,
  Paper,
  Group,
  Stack,
  Box,
  Badge,
  Divider,
  Grid,
  Button,
  Loader,
  Alert,
  Image,
  SimpleGrid,
  Flex,
  Modal,
  ActionIcon,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getVehicleById } from "@/lib/api";
import {
  Vehicle,
  parsePhotoUrls,
  parseEquipments,
  formatPrice,
  formatMileage,
} from "@/lib/models";
import {
  Car,
  Sofa,
  Fuel,
  Leaf,
  Zap,
  Gauge,
  Calendar,
  CreditCard,
  Tag,
  Check,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  TrendingUp,
  X,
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

function getColorHex(colorName: string): string {
  const normalized = colorName.toLowerCase().split("/")[0].trim();
  return colorMap[normalized] || "#808080";
}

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

interface VehicleDetailPageProps {
  vehicleId: string;
}

export default function VehicleDetailPage({ vehicleId }: VehicleDetailPageProps) {
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [modalImageIndex, setModalImageIndex] = useState(0);

  useEffect(() => {
    async function fetchVehicle() {
      try {
        setLoading(true);
        setError(null);
        const data = await getVehicleById(vehicleId);
        setVehicle(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load vehicle details"
        );
        notifications.show({
          title: "Error",
          message: "Failed to load vehicle details",
          color: "red",
        });
      } finally {
        setLoading(false);
      }
    }

    if (vehicleId) {
      fetchVehicle();
    }
  }, [vehicleId]);

  const handleCopyVIN = async (e: React.MouseEvent, vin: string) => {
    e.stopPropagation();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(vin);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = vin;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
      notifications.show({
        title: "VIN Copied",
        message: `VIN ${vin} has been copied to clipboard`,
        color: "green",
        icon: <Copy size={18} />,
      });
    } catch (err) {
      notifications.show({
        title: "Error",
        message: "Failed to copy VIN to clipboard",
        color: "red",
      });
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#f9fafb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Stack align="center" gap="md">
          <Loader size="xl" color="#C1121F" />
          <Text c="dark" size="lg">
            Loading vehicle details...
          </Text>
        </Stack>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#f9fafb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Container size="md">
          <Alert color="red" title="Error loading vehicle">
            {error || "Vehicle not found"}
          </Alert>
          <Button
            mt="xl"
            onClick={() => router.push("/")}
            leftSection={<ArrowLeft size={18} />}
            style={{
              backgroundColor: "#C1121F",
              color: "#FFFFFF",
            }}
          >
            Back to Inventory
          </Button>
        </Container>
      </div>
    );
  }

  // Collect all image URLs
  const photoUrls = parsePhotoUrls(vehicle.photo_urls);
  const additionalImages = [vehicle.i1, vehicle.i2, vehicle.i3].filter(
    (url): url is string => url !== null && url !== ""
  );
  const allImages = [...photoUrls, ...additionalImages];
  const hasImages = allImages.length > 0;

  const equipments = parseEquipments(vehicle.equipments);

  const nextImage = () => {
    if (hasImages) {
      setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    }
  };

  const prevImage = () => {
    if (hasImages) {
      setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    }
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  const openImageModal = (index: number) => {
    setModalImageIndex(index);
    setImageModalOpen(true);
  };

  const closeImageModal = () => {
    setImageModalOpen(false);
  };

  const nextModalImage = () => {
    setModalImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevModalImage = () => {
    setModalImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
        paddingBottom: "3rem",
      }}
    >
      <Container size="xl" py="xl">
        {/* Back Button */}
        <Button
          mb="xl"
          variant="subtle"
          onClick={() => router.push("/")}
          leftSection={<ArrowLeft size={18} />}
          style={{
            color: "#4b5563",
          }}
        >
          Back to Inventory
        </Button>

        <Grid gutter="xl">
          {/* Left Column - Hero Image Gallery */}
          <Grid.Col span={{ base: 12, lg: 8 }}>
            <Paper
              shadow="sm"
              p="md"
              radius="md"
              style={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #e5e7eb",
                position: "sticky",
                top: "2rem",
              }}
            >
              {hasImages ? (
                <Stack gap="md">
                  {/* Main Image */}
                  <Box
                    onClick={() => openImageModal(currentImageIndex)}
                    style={{
                      position: "relative",
                      width: "100%",
                      aspectRatio: "16/10",
                      borderRadius: "8px",
                      overflow: "hidden",
                      backgroundColor: "#f3f4f6",
                      cursor: "pointer",
                    }}
                  >
                    <Image
                      src={allImages[currentImageIndex]}
                      alt={`${vehicle.year} ${vehicle.make} ${vehicle.model} - Image ${currentImageIndex + 1}`}
                      fit="cover"
                      style={{
                        width: "100%",
                        height: "100%",
                      }}
                    />
                    {/* Navigation Arrows */}
                    {allImages.length > 1 && (
                      <>
                        <Button
                          variant="filled"
                          size="md"
                          radius="xl"
                          style={{
                            position: "absolute",
                            left: "1rem",
                            top: "50%",
                            transform: "translateY(-50%)",
                            backgroundColor: "rgba(255, 255, 255, 0.9)",
                            color: "#111827",
                            border: "none",
                            cursor: "pointer",
                            zIndex: 10,
                            width: "48px",
                            height: "48px",
                            padding: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: "48px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                          }}
                          onClick={prevImage}
                        >
                          <ChevronLeft size={24} />
                        </Button>
                        <Button
                          variant="filled"
                          size="md"
                          radius="xl"
                          style={{
                            position: "absolute",
                            right: "1rem",
                            top: "50%",
                            transform: "translateY(-50%)",
                            backgroundColor: "rgba(255, 255, 255, 0.9)",
                            color: "#111827",
                            border: "none",
                            cursor: "pointer",
                            zIndex: 10,
                            width: "48px",
                            height: "48px",
                            padding: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: "48px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                          }}
                          onClick={nextImage}
                        >
                          <ChevronRight size={24} />
                        </Button>
                        {/* Image Counter */}
                        <Badge
                          size="lg"
                          style={{
                            position: "absolute",
                            bottom: "1rem",
                            right: "1rem",
                            backgroundColor: "rgba(0, 0, 0, 0.75)",
                            color: "white",
                            padding: "8px 12px",
                          }}
                        >
                          {currentImageIndex + 1} / {allImages.length}
                        </Badge>
                      </>
                    )}
                  </Box>

                  {/* Thumbnail Gallery */}
                  {allImages.length > 1 && (
                    <SimpleGrid cols={{ base: 4, sm: 6, md: 8 }} spacing="xs">
                      {allImages.map((url, index) => (
                        <Box
                          key={index}
                          onClick={(e) => {
                            e.stopPropagation();
                            goToImage(index);
                            openImageModal(index);
                          }}
                          style={{
                            position: "relative",
                            aspectRatio: "16/10",
                            borderRadius: "6px",
                            overflow: "hidden",
                            cursor: "pointer",
                            border:
                              currentImageIndex === index
                                ? "3px solid #C1121F"
                                : "2px solid #e5e7eb",
                            transition: "all 0.2s",
                            opacity: currentImageIndex === index ? 1 : 0.8,
                          }}
                          onMouseEnter={(e) => {
                            if (currentImageIndex !== index) {
                              e.currentTarget.style.opacity = "1";
                              e.currentTarget.style.borderColor = "#C1121F";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (currentImageIndex !== index) {
                              e.currentTarget.style.opacity = "0.8";
                              e.currentTarget.style.borderColor = "#e5e7eb";
                            }
                          }}
                        >
                          <Image
                            src={url}
                            alt={`Thumbnail ${index + 1}`}
                            fit="cover"
                            style={{
                              width: "100%",
                              height: "100%",
                            }}
                          />
                        </Box>
                      ))}
                    </SimpleGrid>
                  )}
                </Stack>
              ) : (
                <Box
                  style={{
                    aspectRatio: "16/10",
                    backgroundColor: "#f3f4f6",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text c="dimmed" size="lg">
                    No images available
                  </Text>
                </Box>
              )}
            </Paper>
          </Grid.Col>

          {/* Right Column - Vehicle Info & CTA */}
          <Grid.Col span={{ base: 12, lg: 4 }}>
            <Stack gap="lg">
              {/* Title, Price & Key Info */}
              <Paper
                shadow="sm"
                p="lg"
                radius="md"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #e5e7eb",
                }}
              >
                <Stack gap="lg">
                  {/* Title */}
                  <div>
                    <Title order={1} size="h1" c="dark" fw={700} lh={1.2}>
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </Title>
                    {vehicle.trim && (
                      <Text size="lg" c="dimmed" mt={8} fw={500}>
                        {vehicle.trim}
                      </Text>
                    )}
                  </div>

                  {/* Price */}
                  <Box
                    style={{
                      padding: "1rem",
                      backgroundColor: "#f9fafb",
                      borderRadius: "8px",
                      border: "2px solid #e5e7eb",
                    }}
                  >
                    <Text size="xs" c="dimmed" fw={500} mb={4} tt="uppercase" style={{ letterSpacing: "1px" }}>
                      Price
                    </Text>
                    <Text fw={700} c="#22c55e" lh={1} style={{ fontSize: "2.75rem" }}>
                      {formatPrice(vehicle.price)}
                    </Text>
                  </Box>

                  {/* Key Stats Grid */}
                  <SimpleGrid cols={2} spacing="md">
                    {vehicle.year && (
                      <Box
                        style={{
                          padding: "1rem",
                          backgroundColor: "#f9fafb",
                          borderRadius: "8px",
                          border: "1px solid #e5e7eb",
                        }}
                      >
                        <Group gap="xs" mb={4}>
                          <Calendar size={16} color="#6b7280" />
                          <Text size="xs" c="dimmed" fw={500} tt="uppercase" style={{ letterSpacing: "0.5px" }}>
                            Year
                          </Text>
                        </Group>
                        <Text size="xl" fw={700} c="dark">
                          {vehicle.year}
                        </Text>
                      </Box>
                    )}
                    {vehicle.mileage !== null && (
                      <Box
                        style={{
                          padding: "1rem",
                          backgroundColor: "#f9fafb",
                          borderRadius: "8px",
                          border: "1px solid #e5e7eb",
                        }}
                      >
                        <Group gap="xs" mb={4}>
                          <Gauge size={16} color="#6b7280" />
                          <Text size="xs" c="dimmed" fw={500} tt="uppercase" style={{ letterSpacing: "0.5px" }}>
                            Mileage
                          </Text>
                        </Group>
                        <Text size="xl" fw={700} c="dark">
                          {formatMileage(vehicle.mileage)}
                        </Text>
                      </Box>
                    )}
                    {vehicle.condition && (
                      <Box
                        style={{
                          padding: "1rem",
                          backgroundColor: "#f9fafb",
                          borderRadius: "8px",
                          border: "1px solid #e5e7eb",
                        }}
                      >
                        <Group gap="xs" mb={4}>
                          <TrendingUp size={16} color="#6b7280" />
                          <Text size="xs" c="dimmed" fw={500} tt="uppercase" style={{ letterSpacing: "0.5px" }}>
                            Condition
                          </Text>
                        </Group>
                        <Badge
                          size="lg"
                          color={vehicle.condition.toLowerCase() === "new" ? "green" : "blue"}
                          variant="filled"
                        >
                          {vehicle.condition}
                        </Badge>
                      </Box>
                    )}
                    {vehicle.fuel_type && (
                      <Box
                        style={{
                          padding: "1rem",
                          backgroundColor: "#f9fafb",
                          borderRadius: "8px",
                          border: "1px solid #e5e7eb",
                        }}
                      >
                        <Group gap="xs" mb={4}>
                          {getFuelIcon(vehicle.fuel_type)}
                          <Text size="xs" c="dimmed" fw={500} tt="uppercase" style={{ letterSpacing: "0.5px" }}>
                            Fuel
                          </Text>
                        </Group>
                        <Text size="sm" fw={600} c="dark">
                          {vehicle.fuel_type}
                        </Text>
                      </Box>
                    )}
                  </SimpleGrid>

                  {/* CTA Buttons */}
                  <Stack gap="sm" mt="md">
                    {vehicle.vdp && (
                      <Button
                        fullWidth
                        size="lg"
                        radius="md"
                        component="a"
                        href={vehicle.vdp}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          backgroundColor: "#C1121F",
                          color: "#FFFFFF",
                          fontWeight: 600,
                          fontSize: "16px",
                          height: "48px",
                        }}
                      >
                        View Full Listing
                      </Button>
                    )}
                    <Button
                      fullWidth
                      size="lg"
                      variant="outline"
                      radius="md"
                      style={{
                        borderColor: "#C1121F",
                        borderWidth: "2px",
                        color: "#C1121F",
                        fontWeight: 600,
                        fontSize: "16px",
                        height: "48px",
                      }}
                    >
                      Contact Dealer
                    </Button>
                  </Stack>
                </Stack>
              </Paper>

              {/* Quick Specs */}
              <Paper
                shadow="sm"
                p="lg"
                radius="md"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #e5e7eb",
                }}
              >
                <Title order={3} mb="lg" c="dark" fw={600} size="h3">
                  Quick Specs
                </Title>
                <Stack gap="0">
                  <Group justify="space-between" p="sm" style={{ borderRadius: "6px" }}>
                    <Text size="sm" c="dimmed" fw={500}>
                      Exterior Color
                    </Text>
                    <Group gap="xs">
                      <Box
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: "50%",
                          backgroundColor: getColorHex(vehicle.exterior_color),
                          border: "2px solid #e5e7eb",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                        }}
                      />
                      <Text fw={600} c="dark">
                        {vehicle.exterior_color}
                      </Text>
                    </Group>
                  </Group>

                  <Group justify="space-between" p="sm" style={{ borderRadius: "6px" }}>
                    <Text size="sm" c="dimmed" fw={500}>
                      Interior Color
                    </Text>
                    <Group gap="xs">
                      <Box
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: "50%",
                          backgroundColor: getColorHex(vehicle.interior_color),
                          border: "2px solid #e5e7eb",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                        }}
                      />
                      <Text fw={600} c="dark">
                        {vehicle.interior_color}
                      </Text>
                    </Group>
                  </Group>

                  {vehicle.transmission && (
                    <Group justify="space-between" p="sm" style={{ borderRadius: "6px" }}>
                      <Text size="sm" c="dimmed" fw={500}>
                        Transmission
                      </Text>
                      <Text fw={600} c="dark">
                        {vehicle.transmission}
                      </Text>
                    </Group>
                  )}

                  <Divider />

                  <Group justify="space-between" p="sm" style={{ borderRadius: "6px" }}>
                    <Group gap="xs">
                      <CreditCard size={16} color="#6b7280" />
                      <Text size="sm" c="dimmed" fw={500}>
                        VIN
                      </Text>
                    </Group>
                    <Group gap="xs" align="center">
                      <Copy
                        size={14}
                        style={{
                          cursor: "pointer",
                          opacity: 0.6,
                          transition: "opacity 0.2s, transform 0.2s",
                        }}
                        onClick={(e) => handleCopyVIN(e, vehicle.vin)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = "1";
                          e.currentTarget.style.transform = "scale(1.1)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = "0.6";
                          e.currentTarget.style.transform = "scale(1)";
                        }}
                      />
                      <Text fw={600} c="dark" style={{ fontFamily: "monospace", fontSize: "13px" }}>
                        {vehicle.vin}
                      </Text>
                    </Group>
                  </Group>

                  <Group justify="space-between" p="sm" style={{ borderRadius: "6px" }}>
                    <Group gap="xs">
                      <Tag size={16} color="#6b7280" />
                      <Text size="sm" c="dimmed" fw={500}>
                        Stock #
                      </Text>
                    </Group>
                    <Text fw={600} c="dark">
                      {vehicle.stock_number}
                    </Text>
                  </Group>

                  <Group justify="space-between" p="sm" style={{ borderRadius: "6px" }}>
                    <Text size="sm" c="dimmed" fw={500}>
                      Dealer
                    </Text>
                    <Text fw={600} c="dark" ta="right">
                      {vehicle.dealer_name}
                    </Text>
                  </Group>
                </Stack>
              </Paper>

              {/* Description */}
              {vehicle.web_ad_description && (
                <Paper
                  shadow="sm"
                  p="lg"
                  radius="md"
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #e5e7eb",
                  }}
                >
                  <Title order={3} mb="md" c="dark" fw={600} size="h3">
                    Description
                  </Title>
                  <Text size="sm" c="dark" style={{ lineHeight: 1.8 }}>
                    {vehicle.web_ad_description}
                  </Text>
                </Paper>
              )}

              {/* Features & Equipment */}
              {equipments.length > 0 && (
                <Paper
                  shadow="sm"
                  p="lg"
                  radius="md"
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #e5e7eb",
                  }}
                >
                  <Title order={3} mb="lg" c="dark" fw={600} size="h3">
                    Features & Equipment
                  </Title>
                  <SimpleGrid cols={1} spacing="xs">
                    {equipments.map((equipment, index) => (
                      <Group gap="xs" key={index} p="xs">
                        <Check size={16} color="#22c55e" strokeWidth={3} />
                        <Text size="sm" c="dark" fw={500}>
                          {equipment}
                        </Text>
                      </Group>
                    ))}
                  </SimpleGrid>
                </Paper>
              )}
            </Stack>
          </Grid.Col>
        </Grid>
      </Container>

      {/* Image Modal */}
      <Modal
        opened={imageModalOpen}
        onClose={closeImageModal}
        fullScreen
        padding={0}
        withCloseButton={false}
        styles={{
          body: { padding: 0, height: "100vh" },
          content: { 
            backgroundColor: "rgba(0, 0, 0, 0.95)",
            height: "100vh",
            maxWidth: "100vw",
          },
          inner: { padding: "1rem" },
        }}
      >
        <Box
          style={{
            position: "relative",
            width: "100%",
            height: "calc(100vh - 2rem)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "auto",
            padding: "1rem",
            boxSizing: "border-box",
          }}
        >
          {/* Close Button */}
          <ActionIcon
            onClick={closeImageModal}
            size="lg"
            radius="xl"
            variant="filled"
            style={{
              position: "absolute",
              top: "1rem",
              right: "1rem",
              zIndex: 100,
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              color: "#111827",
            }}
          >
            <X size={20} />
          </ActionIcon>

          {/* Main Image Container */}
          <Box
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <img
              src={allImages[modalImageIndex]}
              alt={`${vehicle.year} ${vehicle.make} ${vehicle.model} - Image ${modalImageIndex + 1}`}
              style={{
                maxWidth: "90vw",
                maxHeight: "90vh",
                width: "auto",
                height: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </Box>

          {/* Navigation Arrows */}
          {allImages.length > 1 && (
            <>
              <Button
                variant="filled"
                size="lg"
                radius="xl"
                style={{
                  position: "absolute",
                  left: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  backgroundColor: "rgba(255, 255, 255, 0.9)",
                  color: "#111827",
                  border: "none",
                  cursor: "pointer",
                  zIndex: 100,
                  width: "48px",
                  height: "48px",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: "48px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  prevModalImage();
                }}
              >
                <ChevronLeft size={24} />
              </Button>
              <Button
                variant="filled"
                size="lg"
                radius="xl"
                style={{
                  position: "absolute",
                  right: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  backgroundColor: "rgba(255, 255, 255, 0.9)",
                  color: "#111827",
                  border: "none",
                  cursor: "pointer",
                  zIndex: 100,
                  width: "48px",
                  height: "48px",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: "48px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  nextModalImage();
                }}
              >
                <ChevronRight size={24} />
              </Button>
            </>
          )}

          {/* Image Counter */}
          {allImages.length > 1 && (
            <Badge
              size="lg"
              style={{
                position: "absolute",
                bottom: "1rem",
                right: "1rem",
                backgroundColor: "rgba(0, 0, 0, 0.75)",
                color: "white",
                padding: "8px 12px",
                zIndex: 100,
              }}
            >
              {modalImageIndex + 1} / {allImages.length}
            </Badge>
          )}
        </Box>
      </Modal>
    </div>
  );
}
