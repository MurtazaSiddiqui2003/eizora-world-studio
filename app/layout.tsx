import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eizora World Studio",
  description: "Create, shape, and explore interactive 3D worlds.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
