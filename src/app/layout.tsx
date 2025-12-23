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
    default: "Amaxoft - Soluciones IT & Software Empresarial",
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
    title: "Amaxoft - Soluciones IT & Software Empresarial",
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
    title: "Amaxoft - Soluciones IT & Software Empresarial",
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
  // Los iconos se sirven desde archivos estáticos en /public:
  // - /public/icon.png (favicon)
  // - /public/apple-icon.png (apple touch icon)
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png" />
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
