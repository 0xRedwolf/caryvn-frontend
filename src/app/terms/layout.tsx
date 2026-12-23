import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | Caryvn — Virtual Numbers & SMM Panel',
  description:
    'Terms governing the use of Caryvn virtual numbers for SMS OTP verification, social media growth orders, wallet funds and automatic refunds.',
  alternates: {
    canonical: 'https://www.caryvn.com/terms',
  },
  openGraph: {
    title: 'Terms of Service | Caryvn',
    description:
      'Terms governing Caryvn virtual numbers, SMM orders, wallet funds and automatic refunds.',
    url: 'https://www.caryvn.com/terms',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
