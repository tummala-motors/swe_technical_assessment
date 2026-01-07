import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import { MantineProvider } from "@/components/MantineProvider";
import Header from "@/components/Header";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vehicle Inventory - Tummala Motors",
  description: "Vehicle inventory management system for Tummala Motors",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={roboto.variable}>
      <body
        className={`${roboto.className} antialiased`}
        style={{ fontFamily: roboto.style.fontFamily }}
      >
        <MantineProvider fontFamily={roboto.style.fontFamily}>
          <Header />
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
