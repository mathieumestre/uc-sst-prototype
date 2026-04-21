import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@usercentrics/ui";

export const metadata: Metadata = {
  title: "Usercentrics — Server-Side Tracking",
  description: "Usercentrics Server-Side Tracking dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
