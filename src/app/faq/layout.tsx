import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ — Virtual Numbers, SMS OTP Verification & Social Growth | Caryvn',
  description: 'Answers about Caryvn virtual numbers, SMS OTP verification, automatic refunds, 180+ countries, supported apps and social media growth services — all paid from one wallet.',
  keywords: ['Virtual Number FAQ', 'SMS OTP Verification FAQ', 'Caryvn Support', 'Virtual Number Refund', 'Virtual Number Countries', 'SMM FAQ', 'Caryvn Virtual Numbers'],
  alternates: {
    canonical: 'https://www.caryvn.com/faq',
  },
  openGraph: {
    title: 'Caryvn FAQ — Virtual Numbers, SMS OTP Verification & Social Growth',
    description: 'Answers about virtual numbers, SMS OTP verification, automatic refunds and social media growth services on Caryvn.',
    url: 'https://www.caryvn.com/faq',
    type: 'website',
  },
};

export default function FAQLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
