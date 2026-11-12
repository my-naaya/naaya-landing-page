import type { Metadata, Viewport } from "next";
import { Quicksand, Spline_Sans } from "next/font/google";
import Script from "next/script";
import { GoogleTagManager } from '@next/third-parties/google';
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { CartProvider } from "@/contexts/CartContext";
import PwaInstallBanner from "@/components/pwa/PwaInstallBanner";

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

export const viewport: Viewport = {
  themeColor: "#e94e16",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://my-naaya.com'),
  title: "naaya - Boîte à histoires sans écran & Conteuse audio personnalisée",
  description: "Découvrez naaya, la conteuse audio éco-conçue qui célèbre la diversité culturelle. Histoires personnalisées, sans ondes et sans écran pour les 3-8 ans.",
  keywords: ["naaya", "conteuse", "enfant", "diversité", "éco-conçu", "sans écran"],
  authors: [{ name: "naaya" }],
  alternates: {
    canonical: "https://my-naaya.com/",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "naaya",
  },
  icons: {
    icon: "/icons/icon-192x192.png",
    apple: "/apple-touch-icon.png",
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
  twitter: {
    card: "summary_large_image",
    title: "naaya - La boîte à histoires sans écran & éco-conçue",
    description: "Éveillez l'imaginaire de vos enfants avec des récits du monde. 100% sans écran, sans ondes.",
    images: ["/assets/header-child.webp"],
  },
  other: {
    "google-site-verification": "fb7zcyrc4534ktYzJq_j-4pPTzT73YzDyMyj_QhE3NE",
  }
};

import { Toaster } from "sonner";
import MainWrapper from "@/components/layout/MainWrapper";
import { cn } from "@/lib/utils";
import RouteTracker from "@/components/analytics/RouteTracker";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="scroll-smooth" suppressHydrationWarning>
      <head>
        {/* Axeptio & Google Consent Mode v2 (exécuté AVANT GTM pour conformité stricte) */}
        <script
          id="axeptio-setup"
          dangerouslySetInnerHTML={{
            __html: `window.axeptioSettings = {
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
          };
          
          window._axcb = window._axcb || [];
          window._axcb.push(function(axeptio) {
            axeptio.on("cookies:complete", function(choices) {
              window.dataLayer = window.dataLayer || [];
              window.dataLayer.push({
                event: "axeptio_consent_all",
                axeptio_choices: choices
              });
            });
          });`
          }}
        />
        <Script src="https://static.axept.io/sdk.js" strategy="afterInteractive" />

        {/* Google reCAPTCHA v3 */}
        {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && (
          <Script
            src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
            strategy="afterInteractive"
          />
        )}

        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": "https://my-naaya.com/#website",
                  "url": "https://my-naaya.com",
                  "name": "naaya",
                  "description": "Boîte à histoires sans écran & Conteuse audio personnalisée pour les 3-8 ans.",
                  "publisher": {
                    "@id": "https://my-naaya.com/#organization"
                  },
                  "inLanguage": "fr-FR"
                },
                {
                  "@type": "Organization",
                  "@id": "https://my-naaya.com/#organization",
                  "name": "naaya",
                  "url": "https://my-naaya.com",
                  "logo": "https://my-naaya.com/assets/logo-naaya.webp",
                  "description": "naaya est la première boîte à histoires éco-conçue, réparable et multiculturelle pour enfants. Un jouet éducatif sans onde ni écran pour favoriser la diversité culturelle.",
                  "sameAs": [
                    "https://www.instagram.com/my_naaya/",
                    "https://www.linkedin.com/company/naaya"
                  ]
                },
                {
                  "@type": "Product",
                  "@id": "https://my-naaya.com/#product",
                  "name": "naaya - La boîte à histoires multiculturelle",
                  "image": "https://my-naaya.com/assets/header-child.webp",
                  "description": "La boîte à histoires éco-conçue, réparable et multiculturelle pour les enfants de 3 à 8 ans. Un jouet éducatif sans onde et sans écran.",
                  "brand": {
                    "@type": "Brand",
                    "name": "naaya"
                  },
                  "manufacturer": {
                    "@id": "https://my-naaya.com/#organization"
                  },
                  "offers": {
                    "@type": "Offer",
                    "url": "https://my-naaya.com",
                    "priceCurrency": "EUR",
                    "price": "79.00",
                    "availability": "https://schema.org/PreOrder",
                    "validFrom": "2024-01-01",
                    "priceValidUntil": "2026-12-31",
                    "shippingDetails": {
                      "@type": "OfferShippingDetails",
                      "shippingRate": {
                        "@type": "MonetaryAmount",
                        "value": "0.00",
                        "currency": "EUR"
                      },
                      "shippingDestination": {
                        "@type": "DefinedRegion",
                        "addressCountry": "FR"
                      },
                      "deliveryTime": {
                        "@type": "ShippingDeliveryTime",
                        "handlingTime": {
                          "@type": "QuantitativeValue",
                          "minValue": 0,
                          "maxValue": 1,
                          "unitCode": "DAY"
                        },
                        "transitTime": {
                          "@type": "QuantitativeValue",
                          "minValue": 2,
                          "maxValue": 4,
                          "unitCode": "DAY"
                        }
                      }
                    },
                    "hasMerchantReturnPolicy": {
                      "@type": "MerchantReturnPolicy",
                      "applicableCountry": "FR",
                      "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnPeriod",
                      "merchantReturnDays": 14,
                      "returnMethod": "https://schema.org/ReturnByMail",
                      "returnFees": "https://schema.org/FreeReturn"
                    }
                  }
                }
              ]
            })
          }}
        />

      </head>
      <body
        className={`${quicksand.variable} ${splineSans.variable} antialiased selection:bg-naaya-terracotta selection:text-white flex flex-col min-h-screen`}
      >
        {/* Lien d'évitement accessible WCAG 2.4.1 */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-naaya-terracotta focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none font-bold text-sm"
        >
          Aller au contenu principal
        </a>

        <RouteTracker />
        <Toaster position="bottom-right" richColors closeButton />

        <CartProvider>
          <Nav />
          <MainWrapper>
            {children}
          </MainWrapper>
          <Footer />
          <PwaInstallBanner />
        </CartProvider>
      </body>
    </html>
  );
}
