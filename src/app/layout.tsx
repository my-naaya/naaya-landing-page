import type { Metadata } from "next";
import { Open_Sans, Quicksand, Spline_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  display: "swap",
});

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
  display: "swap",
});

const splineSans = Spline_Sans({
  variable: "--font-spline-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://my-naaya.com'),
  title: "naaya - Boîte à histoires sans écran & Conteuse audio personnalisée",
  description: "Découvrez naaya, la conteuse audio éco-conçue qui célèbre la diversité culturelle. Histoires personnalisées, sans ondes et sans écran pour les 3-8 ans.",
  keywords: ["naaya", "conteuse", "enfant", "diversité", "éco-conçu", "sans écran"],
  authors: [{ name: "naaya" }],
  alternates: {
    canonical: "https://my-naaya.com",
  },
  openGraph: {
    title: "naaya - La boîte à histoires qui fait voyager les enfants",
    description: "Une alternative saine aux écrans. Pré-commandez la conteuse qui renforce l'identité culturelle et stimule l'imaginaire.",
    url: "https://my-naaya.com",
    siteName: "naaya",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/assets/header-child.webp",
        width: 1200,
        height: 630,
        alt: "naaya - La boîte à histoires multiculturelle",
      },
    ],
  },
  other: {
    "google-site-verification": "fb7zcyrc4534ktYzJq_j-4pPTzT73YzDyMyj_QhE3NE",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="scroll-smooth">
      <head>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Round" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap" rel="stylesheet" />

        {/* Google Tag Manager - Chargement optimisé */}
        <Script id="gtm-script" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-5MPD84SJ');`}
        </Script>

        {/* Axeptio - Gestion Consentement RGPD */}
        <Script id="axeptio-setup" strategy="afterInteractive">
          {`window.axeptioSettings = {
            clientId: "686febc6fe5ee7d8fb06fce5",
            cookiesVersion: "naaya-fr-EU",
            googleConsentMode: {
              default: {
                analytics_storage: "denied",
                ad_storage: "denied",
                ad_user_data: "denied",
                ad_personalization: "denied",
                wait_for_update: 500
              }
            }
          };`}
        </Script>
        <Script src="//static.axept.io/sdk.js" strategy="afterInteractive" />

        {/* Google reCAPTCHA v3 */}
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '6LeJGGYsAAAAALy7PG_xvfwRSehzRIglzMUQv6AB'}`}
          strategy="afterInteractive"
        />

        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://my-naaya.com/#organization",
                  "name": "naaya",
                  "url": "https://my-naaya.com",
                  "logo": "https://my-naaya.com/logo.png",
                  "sameAs": [
                    "https://www.instagram.com/naaya_stories",
                    "https://www.linkedin.com/company/naaya"
                  ]
                },
                {
                  "@type": "Product",
                  "name": "Boîte à histoires naaya",
                  "description": "Conteuse audio sans écran et éco-conçue pour enfants de 3 à 8 ans.",
                  "brand": {
                    "@type": "Brand",
                    "name": "naaya"
                  },
                  "offers": {
                    "@type": "Offer",
                    "availability": "https://schema.org/PreOrder",
                    "price": "79.00",
                    "priceCurrency": "EUR",
                    "url": "https://my-naaya.com"
                  },
                  "image": "/assets/header-child.webp",
                  "audience": {
                    "@type": "PeopleAudience",
                    "suggestedMinAge": "3",
                    "suggestedMaxAge": "8"
                  }
                }
              ]
            })
          }}
        />
      </head>
      <body
        className={`${openSans.variable} ${quicksand.variable} ${splineSans.variable} antialiased selection:bg-naaya-terracotta selection:text-white flex flex-col min-h-screen`}
      >
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5MPD84SJ"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          ></iframe>
        </noscript>
        <Nav />
        <main className="flex-grow pt-16 md:pt-20 flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
