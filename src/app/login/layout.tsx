import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Log in | Caryvn — Virtual Numbers & SMM Panel',
  description:
    'Sign in to Caryvn to rent a virtual number for SMS OTP verification, read incoming codes and manage social media growth orders from one wallet.',
  alternates: {
    canonical: 'https://www.caryvn.com/login',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Log in | Caryvn',
    description:
      'Access your Caryvn wallet for virtual numbers, SMS OTP verification and social growth orders.',
    url: 'https://www.caryvn.com/login',
    type: 'website',
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
