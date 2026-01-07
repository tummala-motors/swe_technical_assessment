"use client";

import { MantineProvider as MantineProviderBase, createTheme } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";

export function MantineProvider({ 
  children, 
  fontFamily 
}: { 
  children: React.ReactNode;
  fontFamily: string;
}) {
  const theme = createTheme({
    fontFamily: fontFamily,
    headings: {
      fontFamily: fontFamily,
    },
    colorScheme: "light",
  });

  return (
    <MantineProviderBase theme={theme} defaultColorScheme="light">
      <Notifications />
      {children}
    </MantineProviderBase>
  );
}
