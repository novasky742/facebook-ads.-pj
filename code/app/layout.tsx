import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pages Manager",
  description: "Manage Facebook Pages you are authorized to access.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
