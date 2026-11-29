import type {Metadata} from 'next';
import {Marcellus, Poppins} from 'next/font/google';
import './globals.css'; // Global styles

const marcellus = Marcellus({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-marcellus',
  display: 'swap',
});

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AERIS Sky Homes',
  description:
    'An endless golden-hour architectural journey through AERIS Sky Homes—from rooftop infinity pool and private sky residences to hilltop villa and over-water pavilion.',
  openGraph: {
    title: 'AERIS Sky Homes',
    description:
      'An endless golden-hour architectural journey through AERIS Sky Homes—from rooftop infinity pool and private sky residences to hilltop villa and over-water pavilion.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AERIS Sky Homes',
    description:
      'An endless golden-hour architectural journey through AERIS Sky Homes—from rooftop infinity pool and private sky residences to hilltop villa and over-water pavilion.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${marcellus.variable} ${poppins.variable}`}>
      <body
        suppressHydrationWarning
        className="bg-[#0d1420] text-white font-poppins antialiased overflow-hidden"
      >
        {children}
      </body>
    </html>
  );
}
