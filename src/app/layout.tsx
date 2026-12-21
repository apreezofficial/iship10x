import type { Metadata } from "next";
import { Caveat } from "next/font/google";
import "./globals.css";

const handwritten = Caveat({
  variable: "--font-handwritten",
  subsets: ["latin"],
  weight: "600",
  display: "swap",
});

export const metadata: Metadata = {
  title: "i ship 10x",
  description: "a gift to my self - dfashap",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={handwritten.variable}>
      <body>{children}</body>
    </html>
  );
}
