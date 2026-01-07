"use client";

import {
  Container,
  Title,
  Text,
  Paper,
  TextInput,
  NumberInput,
  Textarea,
  Button,
  Group,
  Stack,
  Grid,
  Alert,
  Loader,
  Stepper,
  Box,
  Select,
  Image,
  ActionIcon,
  Flex,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createVehicle } from "@/lib/api";
import { Vehicle } from "@/lib/models";
import { IconCheck, IconX, IconChevronLeft, IconChevronRight, IconTrash } from "@tabler/icons-react";

interface VehicleFormValues {
  dealer_name: string;
  vin: string;
  year: string;
  make: string;
  model: string;
  trim: string;
  price: number | "";
  mileage: number | "";
  condition: string;
  stock_number: string;
  exterior_color: string;
  interior_color: string;
  transmission: string;
  photo_urls: string;
  web_ad_description: string;
  vdp: string;
  fuel_type: string;
  equipments: string;
  i1: string;
  i2: string;
  i3: string;
}

const VEHICLE_MAKES_AND_MODELS: Record<string, string[]> = {
  "Toyota": ["Camry", "Corolla", "RAV4", "Highlander", "Prius", "Tacoma", "Tundra", "4Runner", "Sienna", "Avalon"],
  "Honda": ["Accord", "Civic", "CR-V", "Pilot", "Odyssey", "HR-V", "Passport", "Ridgeline", "Insight", "Fit"],
  "Ford": ["F-150", "Escape", "Explorer", "Mustang", "Edge", "Expedition", "Ranger", "Bronco", "Fusion", "Focus"],
  "Chevrolet": ["Silverado", "Equinox", "Tahoe", "Malibu", "Traverse", "Suburban", "Camaro", "Trailblazer", "Blazer", "Cruze"],
  "Nissan": ["Altima", "Rogue", "Sentra", "Pathfinder", "Murano", "Frontier", "Titan", "Armada", "Versa", "Maxima"],
  "BMW": ["3 Series", "5 Series", "X3", "X5", "X1", "7 Series", "X7", "4 Series", "X6", "2 Series"],
  "Mercedes-Benz": ["C-Class", "E-Class", "GLC", "GLE", "S-Class", "A-Class", "GLS", "CLA", "GLA", "G-Class"],
  "Audi": ["A4", "A6", "Q5", "Q7", "A3", "Q3", "A5", "Q8", "e-tron", "A8"],
  "Volkswagen": ["Jetta", "Passat", "Tiguan", "Atlas", "Golf", "Arteon", "ID.4", "Taos", "Atlas Cross Sport", "Beetle"],
  "Hyundai": ["Elantra", "Sonata", "Tucson", "Santa Fe", "Palisade", "Kona", "Venue", "Ioniq", "Genesis", "Accent"],
  "Kia": ["Optima", "Sorento", "Sportage", "Telluride", "Forte", "Soul", "Rio", "Stinger", "Carnival", "EV6"],
  "Subaru": ["Outback", "Forester", "Crosstrek", "Ascent", "Impreza", "Legacy", "WRX", "BRZ", "Solterra"],
  "Mazda": ["CX-5", "CX-9", "Mazda3", "Mazda6", "CX-30", "MX-5 Miata", "CX-50", "CX-90"],
  "Jeep": ["Wrangler", "Grand Cherokee", "Cherokee", "Compass", "Renegade", "Wagoneer", "Gladiator"],
  "Lexus": ["RX", "ES", "NX", "GX", "LX", "IS", "UX", "LC", "LS"],
};

const generateYearOptions = (): string[] => {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let i = 0; i <= 30; i++) {
    years.push((currentYear - i).toString());
  }
  return years;
};

const YEAR_OPTIONS = generateYearOptions();
const MAKE_OPTIONS = Object.keys(VEHICLE_MAKES_AND_MODELS).sort();

const EXTERIOR_COLORS = [
  "Black",
  "White",
  "Silver",
  "Gray",
  "Red",
  "Blue",
  "Navy Blue",
  "Green",
  "Brown",
  "Beige",
  "Tan",
  "Gold",
  "Orange",
  "Yellow",
  "Purple",
  "Burgundy",
  "Charcoal",
  "Pearl White",
  "Metallic Silver",
  "Metallic Gray",
  "Metallic Blue",
  "Metallic Red",
  "Other",
];

const INTERIOR_COLORS = [
  "Black",
  "Gray",
  "Beige",
  "Tan",
  "Brown",
  "Cream",
  "White",
  "Red",
  "Blue",
  "Burgundy",
  "Other",
];

const TRANSMISSION_OPTIONS = [
  "Automatic",
  "Manual",
  "CVT (Continuously Variable Transmission)",
  "DCT (Dual Clutch Transmission)",
  "AMT (Automated Manual Transmission)",
  "Semi-Automatic",
  "Other",
];

const FUEL_TYPE_OPTIONS = [
  "Gasoline",
  "Diesel",
  "Hybrid",
  "Electric",
  "Plug-in Hybrid",
  "Flex-Fuel (E85)",
  "CNG (Compressed Natural Gas)",
  "Hydrogen",
  "Other",
];

const SLIDE_NAMES = [
  "Basic Information",
  "Pricing & Condition",
  "Appearance",
  "Specifications",
  "Description & Media",
  "Additional Information",
];

const SLIDE_FIELDS = [
  ["dealer_name", "vin", "year", "make", "model", "trim", "stock_number"],
  ["price", "mileage", "condition"],
  ["exterior_color", "interior_color"],
  ["transmission", "fuel_type"],
  ["web_ad_description", "photo_urls"],
  ["equipments", "i1", "i2", "i3"],
];

export default function CreateVehiclePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [photoUrlsList, setPhotoUrlsList] = useState<string[]>([]);
  const [currentPhotoUrl, setCurrentPhotoUrl] = useState("");
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());

  const form = useForm<VehicleFormValues>({
    initialValues: {
      dealer_name: "",
      vin: "",
      year: "",
      make: "",
      model: "",
      trim: "",
      price: "",
      mileage: "",
      condition: "",
      stock_number: "",
      exterior_color: "",
      interior_color: "",
      transmission: "",
      photo_urls: "",
      web_ad_description: "",
      vdp: "",
      fuel_type: "",
      equipments: "",
      i1: "",
      i2: "",
      i3: "",
    },
    validate: {
      dealer_name: (value) =>
        value.trim().length === 0 ? "Dealer name is required" : null,
      vin: (value) =>
        value.trim().length === 0
          ? "VIN is required"
          : value.length < 10
          ? "VIN must be at least 10 characters"
          : null,
      year: (value) =>
        value === "" ? "Year is required" : null,
      make: (value) =>
        value.trim().length === 0 ? "Make is required" : null,
      model: (value) =>
        value.trim().length === 0 ? "Model is required" : null,
      price: (value) =>
        value === ""
          ? "Price is required"
          : value <= 0
          ? "Price must be greater than 0"
          : null,
      stock_number: (value) =>
        value.trim().length === 0 ? "Stock number is required" : null,
      exterior_color: (value) =>
        value.trim().length === 0 ? "Exterior color is required" : null,
      interior_color: (value) =>
        value.trim().length === 0 ? "Interior color is required" : null,
      web_ad_description: (value) =>
        value.trim().length === 0 ? "Web ad description is required" : null,
    },
  });

  const getAvailableModels = (): string[] => {
    const selectedMake = form.values.make;
    if (!selectedMake || !VEHICLE_MAKES_AND_MODELS[selectedMake]) {
      return [];
    }
    return VEHICLE_MAKES_AND_MODELS[selectedMake];
  };

  const handleMakeChange = (value: string | null) => {
    const newMake = value || "";
    if (form.values.model) {
      form.setFieldValue("model", "");
    }
    form.setFieldValue("make", newMake);
  };

  const validateCurrentSlide = (): boolean => {
    const currentFields = SLIDE_FIELDS[activeSlide];
    
    for (const field of currentFields) {
      const fieldValidation = form.validateField(field);
      if (fieldValidation.hasError) {
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentSlide()) {
      if (activeSlide < SLIDE_NAMES.length - 1) {
        setActiveSlide(activeSlide + 1);
        setError(null);
      }
    } else {
      setError("Please fix the errors in the current step before proceeding.");
      notifications.show({
        title: "Validation Error",
        message: "Please complete all required fields correctly.",
        color: "red",
        icon: <IconX size={18} />,
      });
    }
  };

  const handlePrevious = () => {
    if (activeSlide > 0) {
      setActiveSlide(activeSlide - 1);
      setError(null);
    }
  };

  const handleAddPhotoUrl = () => {
    const trimmedValue = currentPhotoUrl.trim();
    if (!trimmedValue) return;

    // Check if the input contains commas (comma-separated URLs)
    if (trimmedValue.includes(",")) {
      // Split by comma and process each URL
      const urls = trimmedValue
        .split(",")
        .map((url) => url.trim())
        .filter((url) => url.length > 0);

      // Add all new URLs that aren't already in the list
      const newUrls = urls.filter((url) => !photoUrlsList.includes(url));
      if (newUrls.length > 0) {
        const newList = [...photoUrlsList, ...newUrls];
        setPhotoUrlsList(newList);
        form.setFieldValue("photo_urls", newList.join(","));
      }
      setCurrentPhotoUrl("");
    } else {
      // Single URL
      if (!photoUrlsList.includes(trimmedValue)) {
        const newList = [...photoUrlsList, trimmedValue];
        setPhotoUrlsList(newList);
        form.setFieldValue("photo_urls", newList.join(","));
        setCurrentPhotoUrl("");
      }
    }
  };

  const handleRemovePhotoUrl = (urlToRemove: string) => {
    const indexToRemove = photoUrlsList.indexOf(urlToRemove);
    const newList = photoUrlsList.filter((url) => url !== urlToRemove);
    setPhotoUrlsList(newList);
    form.setFieldValue("photo_urls", newList.join(","));
    // Update image errors indices
    if (indexToRemove !== -1) {
      setImageErrors((prev) => {
        const newSet = new Set<number>();
        prev.forEach((idx) => {
          if (idx < indexToRemove) {
            newSet.add(idx);
          } else if (idx > indexToRemove) {
            newSet.add(idx - 1);
          }
        });
        return newSet;
      });
    }
  };

  const handlePhotoUrlKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddPhotoUrl();
    }
  };

  const handlePhotoUrlChange = (value: string) => {
    setCurrentPhotoUrl(value);
  };

  const handlePhotoUrlPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedText = e.clipboardData.getData("text");
    if (pastedText.includes(",")) {
      e.preventDefault();
      // Process comma-separated URLs immediately
      const urls = pastedText
        .split(",")
        .map((url) => url.trim())
        .filter((url) => url.length > 0);

      // Add all new URLs that aren't already in the list
      const newUrls = urls.filter((url) => !photoUrlsList.includes(url));
      if (newUrls.length > 0) {
        const newList = [...photoUrlsList, ...newUrls];
        setPhotoUrlsList(newList);
        form.setFieldValue("photo_urls", newList.join(","));
      }
      setCurrentPhotoUrl("");
    }
  };

  useEffect(() => {
    if (activeSlide === 4) {
      const urls = form.values.photo_urls
        ? form.values.photo_urls.split(",").filter((url) => url.trim().length > 0)
        : [];
      setPhotoUrlsList(urls);
      setImageErrors(new Set()); // Reset image errors when loading URLs
    }
  }, [activeSlide]);

  const handleSubmit = async (values: VehicleFormValues) => {
    const allFields = SLIDE_FIELDS.flat();
    const validation = form.validate();
    
    if (!validation.hasErrors) {
      setLoading(true);
      setError(null);

      const vehicleData: Partial<Vehicle> = {
        dealer_name: values.dealer_name.trim(),
        vin: values.vin.trim().toUpperCase(),
        year: parseInt(values.year, 10),
        make: values.make.trim(),
        model: values.model.trim(),
        trim: values.trim.trim() || null,
        price: values.price as number,
        mileage: values.mileage !== "" ? (values.mileage as number) : null,
        condition: values.condition.trim() || null,
        stock_number: values.stock_number.trim(),
        exterior_color: values.exterior_color.trim(),
        interior_color: values.interior_color.trim(),
        transmission: values.transmission.trim() || null,
        photo_urls: photoUrlsList.length > 0 ? photoUrlsList.join(",") : "",
        web_ad_description: values.web_ad_description.trim(),
        vdp: values.vdp.trim() || null,
        fuel_type: values.fuel_type.trim() || null,
        equipments: values.equipments.trim() || null,
        i1: values.i1.trim() || null,
        i2: values.i2.trim() || null,
        i3: values.i3.trim() || null,
      };

      try {
        const createdVehicle = await createVehicle(vehicleData);
        notifications.show({
          title: "Success!",
          message: `Vehicle ${createdVehicle.vin} has been created successfully.`,
          color: "green",
          icon: <IconCheck size={18} />,
        });
        router.push("/");
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to create vehicle";
        setError(errorMessage);
        notifications.show({
          title: "Error",
          message: errorMessage,
          color: "red",
          icon: <IconX size={18} />,
        });
      } finally {
        setLoading(false);
      }
    } else {
      setError("Please fix all errors before submitting.");
      notifications.show({
        title: "Validation Error",
        message: "Please complete all required fields correctly.",
        color: "red",
        icon: <IconX size={18} />,
      });
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
      }}
    >
      <Container size="xl" py="xl">
        <Stack gap="xl">
          <div>
            <Title order={1} mb="xs" c="dark">
              Add New Vehicle
            </Title>
            <Text c="dimmed" size="lg">
              Enter vehicle information to create a new inventory entry
            </Text>
          </div>

          <Paper
            shadow="xl"
            p="xl"
            radius="sm"
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "6px",
            }}
          >
            <form 
              onSubmit={(e) => {
                e.preventDefault();
              }}
            >
              <Stack gap="lg">
                {/* {error && (
                  <Alert color="red" title="Error">
                    {error}
                  </Alert>
                )} */}

                <Box 
                  style={{ 
                    width: "100%", 
                    overflowX: "auto",
                    overflowY: "hidden",
                    WebkitOverflowScrolling: "touch",
                  }}
                >
                  <Stepper
                    active={activeSlide}
                    onStepClick={setActiveSlide}
                    allowNextStepsSelect={false}
                    orientation="horizontal"
                    size="sm"
                    styles={{
                      root: {
                        width: "max-content",
                        minWidth: "100%",
                        paddingBottom: "8px",
                      },
                      steps: {
                        display: "flex",
                        width: "max-content",
                        minWidth: "100%",
                        flexWrap: "nowrap",
                      },
                      step: {
                        flex: "0 0 auto",
                        minWidth: "80px",
                        maxWidth: "none",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        padding: "0 8px",
                      },
                      stepBody: {
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        width: "100%",
                      },
                      stepIcon: {
                        marginBottom: "8px",
                        flexShrink: 0,
                      },
                      stepLabel: {
                        marginTop: "4px",
                        textAlign: "center",
                        fontSize: "11px",
                        fontWeight: 500,
                        lineHeight: 1.2,
                        wordBreak: "break-word",
                        width: "100%",
                        whiteSpace: "normal",
                      },
                      separator: {
                        marginLeft: "4px",
                        marginRight: "4px",
                        marginTop: "-18px",
                        flex: "0 0 20px",
                        minWidth: "20px",
                        maxWidth: "none",
                      },
                    }}
                  >
                    {SLIDE_NAMES.map((name, index) => (
                      <Stepper.Step
                        key={index}
                        label={name}
                      />
                    ))}
                  </Stepper>
                </Box>

                <Box
                  style={{
                    minHeight: "400px",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* Slide 1: Basic Information */}
                  {activeSlide === 0 && (
                    <Box>
                      <Title order={3} c="dark" mb="md">
                        Basic Information
                      </Title>

                <Grid>
                  <Grid.Col span={{ base: 12, md: 6 }}>
                    <TextInput
                      label="Dealer Name"
                      placeholder="Enter dealer name"
                      required
                      {...form.getInputProps("dealer_name")}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, md: 6 }}>
                    <TextInput
                      label="VIN"
                      placeholder="Enter Vehicle Identification Number"
                      required
                      value={form.values.vin}
                      onChange={(e) => {
                        const upperValue = e.target.value.toUpperCase().replace(/\s/g, '');
                        form.setFieldValue("vin", upperValue);
                      }}
                      error={form.errors.vin}
                      style={{ textTransform: "uppercase" }}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, md: 4 }}>
                    <Select
                      label="Year"
                      placeholder="Select year"
                      required
                      data={YEAR_OPTIONS}
                      searchable
                      {...form.getInputProps("year")}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, md: 4 }}>
                    <Select
                      label="Make"
                      placeholder="Select make"
                      required
                      data={MAKE_OPTIONS}
                      searchable
                      value={form.values.make}
                      onChange={(value) => handleMakeChange(value)}
                      error={form.errors.make}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, md: 4 }}>
                    <Select
                      label="Model"
                      placeholder={form.values.make ? "Select model" : "Select make first"}
                      required
                      data={getAvailableModels()}
                      searchable
                      disabled={!form.values.make}
                      value={form.values.model}
                      onChange={(value) => form.setFieldValue("model", value || "")}
                      error={form.errors.model}
                      key={form.values.make}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, md: 6 }}>
                    <TextInput
                      label="Trim"
                      placeholder="Enter trim level (optional)"
                      {...form.getInputProps("trim")}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, md: 6 }}>
                    <TextInput
                      label="Stock Number"
                      placeholder="Enter stock number"
                      required
                      {...form.getInputProps("stock_number")}
                    />
                  </Grid.Col>
                </Grid>

                    </Box>
                  )}

                  {/* Slide 2: Pricing & Condition */}
                  {activeSlide === 1 && (
                    <Box>
                      <Title order={3} c="dark" mb="md">
                        Pricing & Condition
                      </Title>
                      <Grid>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                          <NumberInput
                            label="Price"
                            placeholder="Enter price in USD"
                            required
                            min={0}
                            prefix="$"
                            thousandSeparator=","
                            {...form.getInputProps("price")}
                          />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                          <NumberInput
                            label="Mileage"
                            placeholder="Enter mileage (optional)"
                            min={0}
                            thousandSeparator=","
                            {...form.getInputProps("mileage")}
                          />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                          <TextInput
                            label="Condition"
                            placeholder="e.g., New, Used, Certified"
                            {...form.getInputProps("condition")}
                          />
                        </Grid.Col>
                      </Grid>
                    </Box>
                  )}

                  {/* Slide 3: Appearance */}
                  {activeSlide === 2 && (
                    <Box>
                      <Title order={3} c="dark" mb="md">
                        Appearance
                      </Title>
                      <Grid>
                        <Grid.Col span={{ base: 12, md: 6 }}>
                          <Select
                            label="Exterior Color"
                            placeholder="Select exterior color"
                            required
                            data={EXTERIOR_COLORS}
                            searchable
                            {...form.getInputProps("exterior_color")}
                          />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, md: 6 }}>
                          <Select
                            label="Interior Color"
                            placeholder="Select interior color"
                            required
                            data={INTERIOR_COLORS}
                            searchable
                            {...form.getInputProps("interior_color")}
                          />
                        </Grid.Col>
                      </Grid>
                    </Box>
                  )}

                  {/* Slide 4: Specifications */}
                  {activeSlide === 3 && (
                    <Box>
                      <Title order={3} c="dark" mb="md">
                        Specifications
                      </Title>
                      <Grid>
                        <Grid.Col span={{ base: 12, md: 6 }}>
                          <Select
                            label="Transmission"
                            placeholder="Select transmission type"
                            data={TRANSMISSION_OPTIONS}
                            searchable
                            clearable
                            {...form.getInputProps("transmission")}
                          />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, md: 6 }}>
                          <Select
                            label="Fuel Type"
                            placeholder="Select fuel type"
                            data={FUEL_TYPE_OPTIONS}
                            searchable
                            clearable
                            {...form.getInputProps("fuel_type")}
                          />
                        </Grid.Col>
                      </Grid>
                    </Box>
                  )}

                  {/* Slide 5: Description & Media */}
                  {activeSlide === 4 && (
                    <Box>
                      <Title order={3} c="dark" mb="md">
                        Description & Media
                      </Title>
                      <Textarea
                        label="Web Ad Description"
                        placeholder="Enter detailed description of the vehicle"
                        required
                        minRows={8}
                        autosize
                        {...form.getInputProps("web_ad_description")}
                      />
                      <Box mt="md">
                        <Text size="sm" fw={500} mb="xs">
                          Photo URLs
                        </Text>
                        <TextInput
                          placeholder="Enter photo URL and press Enter, or paste comma-separated URLs"
                          value={currentPhotoUrl}
                          onChange={(e) => handlePhotoUrlChange(e.target.value)}
                          onKeyDown={handlePhotoUrlKeyPress}
                          onPaste={handlePhotoUrlPaste}
                          rightSection={
                            <ActionIcon
                              onClick={handleAddPhotoUrl}
                              disabled={!currentPhotoUrl.trim()}
                              variant="subtle"
                            >
                              <IconCheck size={18} />
                            </ActionIcon>
                          }
                          mb="md"
                        />
                        <Stack gap="xs">
                          {photoUrlsList.map((url, index) => (
                            <Flex
                              key={index}
                              align="center"
                              gap="md"
                              p="xs"
                              style={{
                                border: "1px solid #e0e0e0",
                                borderRadius: "4px",
                                backgroundColor: "#fafafa",
                              }}
                            >
                              <Box
                                style={{
                                  width: 60,
                                  height: 60,
                                  flexShrink: 0,
                                  borderRadius: "4px",
                                  overflow: "hidden",
                                  backgroundColor: "#e0e0e0",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                {!imageErrors.has(index) ? (
                                  <Image
                                    src={url}
                                    alt={`Photo ${index + 1}`}
                                    width={60}
                                    height={60}
                                    fit="cover"
                                    radius="sm"
                                    onError={() => {
                                      setImageErrors((prev) => new Set(prev).add(index));
                                    }}
                                  />
                                ) : (
                                  <Text size="xs" c="dimmed" ta="center" p="xs">
                                    No Image
                                  </Text>
                                )}
                              </Box>
                              <Text
                                size="sm"
                                style={{
                                  flex: 1,
                                  wordBreak: "break-all",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {url}
                              </Text>
                              <ActionIcon
                                color="red"
                                variant="subtle"
                                onClick={() => handleRemovePhotoUrl(url)}
                              >
                                <IconTrash size={18} />
                              </ActionIcon>
                            </Flex>
                          ))}
                        </Stack>
                        {photoUrlsList.length === 0 && (
                          <Text size="sm" c="dimmed" mt="xs">
                            No photo URLs added yet. Enter a URL and press Enter to add.
                          </Text>
                        )}
                      </Box>
                    </Box>
                  )}

                  {/* Slide 6: Additional Information */}
                  {activeSlide === 5 && (
                    <Box>
                      <Title order={3} c="dark" mb="md">
                        Additional Information
                      </Title>
                      <Textarea
                        label="Equipment/Features"
                        placeholder="Enter comma-separated list of equipment and features (optional)"
                        minRows={2}
                        description="Separate multiple items with commas"
                        {...form.getInputProps("equipments")}
                      />
                      <Grid mt="md">
                        <Grid.Col span={{ base: 12, md: 4 }}>
                          <TextInput
                            label="Image URL 1"
                            placeholder="Enter image URL (optional)"
                            {...form.getInputProps("i1")}
                          />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                          <TextInput
                            label="Image URL 2"
                            placeholder="Enter image URL (optional)"
                            {...form.getInputProps("i2")}
                          />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                          <TextInput
                            label="Image URL 3"
                            placeholder="Enter image URL (optional)"
                            {...form.getInputProps("i3")}
                          />
                        </Grid.Col>
                      </Grid>
                    </Box>
                  )}
                </Box>

                <Group justify="space-between" mt="xl">
                  <Group>
                    <Button
                      variant="outline"
                      onClick={() => router.push("/")}
                      disabled={loading}
                    >
                      Cancel
                    </Button>
                    {activeSlide > 0 && (
                      <Button
                        variant="default"
                        leftSection={<IconChevronLeft size={16} />}
                        onClick={handlePrevious}
                        disabled={loading}
                      >
                        Previous
                      </Button>
                    )}
                  </Group>
                  <Group>
                    {activeSlide < SLIDE_NAMES.length - 1 ? (
                      <Button
                        rightSection={<IconChevronRight size={16} />}
                        onClick={handleNext}
                        disabled={loading}
                        style={{
                          backgroundColor: "#C1121F",
                          color: "#FFFFFF",
                        }}
                      >
                        Next
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={() => {
                          const validation = form.validate();
                          if (!validation.hasErrors) {
                            handleSubmit(form.values);
                          } else {
                            setError("Please fix all errors before submitting.");
                            notifications.show({
                              title: "Validation Error",
                              message: "Please complete all required fields correctly.",
                              color: "red",
                              icon: <IconX size={18} />,
                            });
                          }
                        }}
                        loading={loading}
                        style={{
                          backgroundColor: "#C1121F",
                          color: "#FFFFFF",
                        }}
                      >
                        {loading ? "Creating..." : "Create Vehicle"}
                      </Button>
                    )}
                  </Group>
                </Group>
              </Stack>
            </form>
          </Paper>
        </Stack>
      </Container>
    </div>
  );
}
