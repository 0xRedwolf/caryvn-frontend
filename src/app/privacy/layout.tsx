import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Caryvn — Virtual Numbers & SMS Verification',
  description:
    'How Caryvn collects, uses and safeguards your personal data when you rent virtual numbers, verify accounts by SMS or order social media growth services.',
  alternates: {
    canonical: 'https://www.caryvn.com/privacy',
  },
  openGraph: {
    title: 'Privacy Policy | Caryvn',
    description:
      'How Caryvn collects, uses and safeguards your personal data across virtual numbers and social growth services.',
    url: 'https://www.caryvn.com/privacy',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
