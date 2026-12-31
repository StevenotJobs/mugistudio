import type { Metadata } from "next";
import { Handjet } from "next/font/google";
import "./globals.css";

const handjet = Handjet({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-handjet",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Steve Mugi — Creative Developer",
  description:
    "Freelance creative developer in Nairobi, building websites that leave a mark, for businesses and agencies.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${handjet.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
