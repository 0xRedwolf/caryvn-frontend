import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'API Documentation — Virtual Numbers & SMM REST API v2 | Caryvn',
  description:
    'Caryvn v2 REST API documentation: rent virtual numbers for SMS OTP verification, read incoming codes by polling or webhook, query 800+ social services and track orders from one key and one wallet.',
  keywords: [
    'Virtual number API', 'SMS OTP API', 'OTP verification API', 'SMM panel API', 'reseller API',
    'SMM API documentation', 'social media panel API', 'Caryvn API', 'SMM v2 API',
    'OTP automation API', 'Caryvn developer docs'
  ],
  openGraph: {
    title: 'API Documentation — Virtual Numbers & SMM REST API v2 | Caryvn',
    description: 'Automate SMS verification with virtual numbers and social orders from one key and one wallet using the Caryvn v2 REST API.',
    url: 'https://www.caryvn.com/api-docs',
    siteName: 'Caryvn',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'API Documentation — Virtual Numbers & SMM REST API v2 | Caryvn',
    description: 'Automate SMS verification with virtual numbers and social orders from one key and one wallet using the Caryvn v2 REST API.',
  },
  alternates: {
    canonical: 'https://www.caryvn.com/api-docs',
  },
};

export default function ApiDocsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
