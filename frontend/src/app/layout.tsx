import type { Metadata } from "next";
import { Inter, Fraunces, Syne } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  style: ["normal", "italic"],
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
});

export const metadata: Metadata = {
  title: "EmotionSense | AI-Driven Adaptive Learning",
  description: "Real-time emotion-aware e-learning platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${fraunces.variable} ${syne.variable} font-sans antialiased`}>
        {children}
        <Script 
          src="https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js" 
          strategy="beforeInteractive" 
        />
      </body>
    </html>
  );
}
