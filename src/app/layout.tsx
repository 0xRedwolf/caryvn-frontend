import type { Metadata } from "next";
import { Inter, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { MotionProvider } from "@/components/landing/MotionContext";
import SessionTimeoutModal from "@/components/SessionTimeoutModal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.caryvn.com'),
  alternates: {
    canonical: '/',
  },
  title: "Caryvn — Instant Virtual Numbers & SMS OTP Verification | SMM Panel",
  description:
    "Rent a private virtual number and receive SMS OTP codes online in seconds for WhatsApp, Telegram, Google, OpenAI & 500+ apps across 180+ countries — with 100% auto-refund if no code arrives. One wallet also covers social media growth services for Instagram, TikTok and YouTube.",
  keywords: [
    "Virtual Numbers",
    "Virtual Phone Number",
    "Temporary Phone Number",
    "Receive SMS Online",
    "SMS Verification",
    "OTP Verification",
    "Buy OTP Online",
    "Virtual SMS Number",
    "Rent a Virtual Number",
    "Disposable Phone Number",
    "WhatsApp Virtual Number",
    "Telegram OTP Verification",
    "Google Verification Number",
    "OpenAI SMS Verification",
    "Instagram Verification Number",
    "Virtual Number Nigeria",
    "ZapOTP Alternative",
    "SMS Activate Alternative",
    "SMM Panel",
    "Social Media Marketing",
    "Instagram Followers",
    "TikTok Views",
    "TikTok Followers",
    "TikTok Likes",
    "Instagram Likes",
    "Instagram Views",
    "YouTube Subscribers",
    "Cheap SMM Services",
    "Social Media Boosting",
    "Social Media Growth",
    "Buy Followers",
    "Digital Marketing",
    "Caryvn"
  ],
  openGraph: {
    title: "Caryvn — Instant Virtual Numbers & SMS OTP Verification",
    description:
      "Rent a private number for SMS verification in seconds — WhatsApp, Telegram, Google, OpenAI & 500+ apps. One wallet for virtual numbers and social growth.",
    url: "https://www.caryvn.com",
    siteName: "Caryvn",
    images: [
      {
        url: "/logo-full.png",
        width: 1200,
        height: 630,
        alt: "Caryvn — virtual numbers and SMS OTP verification",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Caryvn — Instant Virtual Numbers & SMS OTP Verification",
    description:
      "Rent a private number for SMS verification in seconds — WhatsApp, Telegram, Google, OpenAI & 500+ apps. One wallet for virtual numbers and social growth.",
    images: ["/logo-full.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
  },
  manifest: "/site.webmanifest",
};

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://www.caryvn.com/#organization',
      name: 'Caryvn',
      url: 'https://www.caryvn.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.caryvn.com/svg-logo-light.svg',
      },
      email: 'support@caryvn.com',
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'support@caryvn.com',
        availableLanguage: ['en'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': 'https://www.caryvn.com/#website',
      url: 'https://www.caryvn.com',
      name: 'Caryvn',
      publisher: { '@id': 'https://www.caryvn.com/#organization' },
      inLanguage: 'en',
    },
    {
      '@type': 'Service',
      '@id': 'https://www.caryvn.com/#service',
      name: 'Caryvn — Virtual Numbers & Social Media Growth',
      provider: { '@id': 'https://www.caryvn.com/#organization' },
      url: 'https://www.caryvn.com',
      description:
        'Private one-time virtual numbers for SMS OTP verification across WhatsApp, Telegram, Google, OpenAI and 500+ apps in 180+ countries, plus social media growth services for Instagram, TikTok and YouTube from one wallet.',
      areaServed: 'Worldwide',
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Caryvn services',
        itemListElement: [
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Virtual numbers for SMS OTP verification',
              description:
                'Rent a private temporary phone number and read the SMS verification code on screen. Automatic refund if no SMS arrives before the activation window closes.',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Social media growth services',
              description:
                'Followers, likes, views and watch time for Instagram, TikTok and YouTube, ordered from the same wallet as virtual numbers.',
            },
          },
        ],
      },
    },
  ],
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

// Applied before first paint so the stored theme never flashes.
const themeInitScript = `(function(){try{var t=localStorage.getItem('caryvn_theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(d?'dark':'light');r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`light ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
      </head>
      <body className={`${inter.variable} font-display antialiased bg-slate-50 text-slate-900 dark:bg-[#070a12] dark:text-[#eef1f7]`}>
        <ThemeProvider>
          <AuthProvider>
            <MotionProvider>
              {children}
              <SessionTimeoutModal />
            </MotionProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

