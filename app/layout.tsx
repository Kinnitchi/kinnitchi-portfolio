import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { personal } from "@/data/portfolio";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument",
});

// Labels only ever use the regular weight: a single static file is lighter than the variable font.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-jetbrains",
});

const TITLE = `${personal.name} — ${personal.role}`;
const DESCRIPTION =
  "Especialista TOTVS Fluig: processos BPMN, formulários, datasets, integrações com TOTVS RM e Protheus e portais WCM — com o acabamento de front-end de um produto.";

export const metadata: Metadata = {
  metadataBase: new URL(personal.siteUrl),
  title: { default: TITLE, template: `%s — ${personal.name}` },
  description: DESCRIPTION,
  keywords: [
    "TOTVS Fluig",
    "Especialista Fluig",
    "Desenvolvedor Fluig",
    "BPMN",
    "ECM",
    "WCM",
    "TOTVS RM",
    "Protheus",
    "Front-end",
    "React",
    "Next.js",
  ],
  authors: [{ name: personal.name, url: personal.siteUrl }],
  creator: personal.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: personal.name,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0e0f0e",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: personal.name,
  jobTitle: personal.role,
  url: personal.siteUrl,
  email: `mailto:${personal.email}`,
  sameAs: [personal.linkedin, personal.github],
  knowsAbout: ["TOTVS Fluig", "BPMN", "TOTVS RM", "Protheus", "React", "Next.js", "TypeScript"],
};

// Built from static data; escaping "<" keeps the JSON inert inside the <script> tag.
const jsonLd = JSON.stringify(personJsonLd).replace(/</g, "\\u003c");

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-ink font-sans text-paper antialiased">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
        >
          Pular para o conteúdo
        </a>
        <Navbar />
        {children}
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </body>
    </html>
  );
}
