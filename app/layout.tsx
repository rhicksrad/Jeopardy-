import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://rhicksrad.github.io/Jeopardy-/'),
  title: 'Vet Jeopardy! — ECC Challenge',
  description: 'A production-ready, multi-game emergency and critical care challenge for veterinary students.',
  openGraph: {
    title: 'Vet Jeopardy! — ECC Challenge',
    description: 'Twelve games and 360 textbook-grounded clues for small-animal emergency and critical care review.',
    type: 'website',
    images: [{ url: '/Jeopardy-/og.png', width: 1200, height: 630, alt: 'Vet Jeopardy Emergency and Critical Care Challenge' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vet Jeopardy! — ECC Challenge',
    description: 'A multi-game ECC teaching challenge for veterinary students.',
    images: ['/Jeopardy-/og.png'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
