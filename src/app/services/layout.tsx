import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Social Media Growth Services — Instagram, TikTok & YouTube | Caryvn',
  description: 'Buy social media growth services from Caryvn — Instagram and TikTok followers, likes and views, plus YouTube subscribers and watch hours. Rates per 1,000 units in NGN, paid from the same wallet you use for virtual numbers.',
  keywords: ['Instagram Services', 'TikTok Services', 'YouTube Services', 'Buy Followers', 'Buy Likes', 'Buy Views', 'SMM Panel Services', 'Social Media Growth Services', 'Caryvn SMM'],
  alternates: {
    canonical: 'https://www.caryvn.com/services',
  },
  openGraph: {
    title: 'Social Media Growth Services — Instagram, TikTok & YouTube | Caryvn',
    description: 'Instagram, TikTok and YouTube growth services from the same wallet you use for virtual numbers and SMS verification.',
    url: 'https://www.caryvn.com/services',
    type: 'website',
  },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
