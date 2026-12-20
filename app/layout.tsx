import './shared/fonts.css';
import type { Metadata } from 'next';
import './design.css';
import './styles.css';

export const metadata: Metadata = {
  title: 'Indofast Energy',
  description: 'Whether it’s your daily hustle or a critical delivery, Indofast Energy keeps you on the move with instant battery swaps and zero downtime - so you never miss a beat.',
  alternates: { canonical: 'https://indofastenergy.com/' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
