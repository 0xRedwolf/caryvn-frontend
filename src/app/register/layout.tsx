import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create a Free Account | Caryvn — Virtual Numbers & SMS OTP',
  description:
    'Create a free Caryvn account to rent private virtual numbers for WhatsApp, Telegram, Google and OpenAI verification, or order social media growth from the same wallet.',
  keywords: [
    'Create Caryvn account',
    'Buy virtual number online',
    'Virtual number sign up',
    'SMS OTP verification sign up',
    'Rent phone number Nigeria',
  ],
  alternates: {
    canonical: 'https://www.caryvn.com/register',
  },
  openGraph: {
    title: 'Create a Free Account | Caryvn',
    description:
      'Rent private virtual numbers for SMS OTP verification and order social growth from one wallet.',
    url: 'https://www.caryvn.com/register',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Create a Free Account | Caryvn',
    description:
      'Rent private virtual numbers for SMS OTP verification and order social growth from one wallet.',
    images: ['https://www.caryvn.com/logo-full.png'],
  },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
