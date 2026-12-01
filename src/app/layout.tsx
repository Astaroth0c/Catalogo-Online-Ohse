import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Catálogo Ohse · Painel + Revista de Ofertas",
  description: "Sistema de catálogo de ofertas com painel administrativo e revista digital com efeito de virar página e envio de orçamento por WhatsApp.",
  keywords: ["catálogo", "revista digital", "ofertas", "whatsapp", "distribuidora", "flipbook"],
  authors: [{ name: "Ohse Distribuidora" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Catálogo Ohse · Revista de Ofertas",
    description: "Catálogo digital com efeito de virar página e orçamento via WhatsApp.",
    siteName: "Ohse Distribuidora",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
