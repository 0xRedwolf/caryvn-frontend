import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Choose a New Password | Caryvn',
  description: 'Set a new password for your Caryvn account.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
