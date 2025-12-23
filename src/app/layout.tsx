import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Amaxoft - IT Solutions & Business Management",
    template: "%s | Amaxoft",
  },
  description:
    "Soluciones tecnológicas integrales para empresas. Software contable, administrativo y servicios de tecnología profesional para impulsar tu negocio.",
  keywords: [
    "software contable",
    "software administrativo",
    "soluciones IT",
    "tecnología empresarial",
    "gestión empresarial",
    "Amaxoft",
  ],
  authors: [{ name: "Amaxoft IT Solutions" }],
  creator: "Amaxoft IT Solutions",
  publisher: "Amaxoft IT Solutions",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "Amaxoft - IT Solutions & Business Management",
    description:
      "Soluciones tecnológicas integrales para empresas. Software contable, administrativo y servicios de tecnología profesional.",
    url: "/",
    siteName: "Amaxoft",
    locale: "es_CO",
    type: "website",
    images: [
      {
        url: "/LOGOAMAXOFT.png",
        width: 1200,
        height: 630,
        alt: "Amaxoft IT Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Amaxoft - IT Solutions & Business Management",
    description:
      "Soluciones tecnológicas integrales para empresas. Software contable, administrativo y servicios de tecnología profesional.",
    images: ["/LOGOAMAXOFT.png"],
    creator: "@amaxoft",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#166099" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
