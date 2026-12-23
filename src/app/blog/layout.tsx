import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blog — SMS Verification, Virtual Numbers & Social Growth Guides | Caryvn',
  description:
    'Practical guides from Caryvn on virtual numbers, SMS OTP verification, keeping accounts verified, and growing Instagram, TikTok and YouTube profiles in 2026.',
  keywords: [
    'Virtual Number Guide',
    'SMS OTP Verification Guide',
    'Receive SMS Online Tips',
    'OTP Verification Apps',
    'Social Media Blog',
    'How to grow your account fast 2026',
    'SMM Tips',
    'TikTok Algorithm 2026',
    'Instagram Marketing',
    'Caryvn Blog',
  ],
  alternates: {
    canonical: 'https://www.caryvn.com/blog',
  },
  openGraph: {
    title: 'Caryvn Blog — SMS Verification & Social Growth Guides',
    description:
      'Guides on virtual numbers, SMS OTP verification and growing social profiles in 2026.',
    url: 'https://www.caryvn.com/blog',
    type: 'website',
    images: [
      {
        url: 'https://www.caryvn.com/logo-full.png',
        width: 1200,
        height: 630,
        alt: 'Caryvn Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Caryvn Blog — SMS Verification & Social Growth Guides',
    description:
      'Guides on virtual numbers, SMS OTP verification and growing social profiles in 2026.',
    images: ['https://www.caryvn.com/logo-full.png'],
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
