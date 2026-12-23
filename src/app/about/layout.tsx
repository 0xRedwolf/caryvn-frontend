import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Caryvn — Virtual Numbers & Social Media Growth in One Wallet',
  description:
    'Caryvn is a virtual-number service for SMS OTP verification and a social media growth panel in one wallet. Founded in 2026, we help creators, businesses and resellers verify accounts and grow their profiles.',
  keywords: [
    'About Caryvn',
    'Virtual Number Provider',
    'SMS Verification Service',
    'SMM Panel Nigeria',
    'Caryvn Virtual Numbers',
    'OTP Verification Platform',
  ],
  alternates: {
    canonical: 'https://www.caryvn.com/about',
  },
  openGraph: {
    title: 'About Caryvn — Virtual Numbers & Social Media Growth',
    description:
      'One wallet for private virtual numbers, SMS OTP verification and social growth services.',
    url: 'https://www.caryvn.com/about',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Caryvn — Virtual Numbers & Social Media Growth',
    description:
      'One wallet for private virtual numbers, SMS OTP verification and social growth services.',
    images: ['https://www.caryvn.com/logo-full.png'],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
