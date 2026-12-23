import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Reset Password | Caryvn',
  description: 'Reset the password for your Caryvn virtual numbers and social growth account.',
  alternates: {
    canonical: 'https://www.caryvn.com/forgot-password',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
