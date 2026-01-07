"use client";

import { Container, Group, Image, Title } from "@mantine/core";
import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [imageError, setImageError] = useState(false);

  return (
    <header
      style={{
        backgroundColor: "#ffffff",
        borderBottom: "1px solid #e5e7eb",
      }}
    >
      <Container size="xl" py="md" px="sm">
        <Group justify="space-between">
          <Link href="/" style={{ textDecoration: "none" }}>
            {!imageError ? (
              <div
                style={{
                  backdropFilter: "blur(10px)",
                  WebkitBackdropFilter: "blur(10px)",
                  backgroundColor: "rgba(59, 130, 246, 0.7)",
                  borderRadius: "8px",
                  padding: "4px 8px",
                  border: "1px solid rgba(147, 197, 253, 0.3)",
                  boxShadow: "0 4px 6px rgba(59, 130, 246, 0.3)",
                }}
              >
                <Image
                  src="/logo.avif"
                  alt="Tummala Motors Logo"
                  h={25}
                  w="auto"
                  fit="contain"
                  onError={() => setImageError(true)}
                />
              </div>
            ) : (
              <Title order={3} fw={700} c="dark">
                Tummala Motors
              </Title>
            )}
          </Link>
        </Group>
      </Container>
    </header>
  );
}
