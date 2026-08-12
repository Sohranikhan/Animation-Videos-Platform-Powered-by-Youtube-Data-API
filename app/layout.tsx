import type { Metadata } from 'next';
import Script from 'next/script';
import { Baloo_2, Nunito_Sans } from 'next/font/google';
import './globals.css';

import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { WatchlistProvider } from '@/components/layout/WatchlistProvider';
import { AuthProvider } from '@/context/AuthContext';

const nunito = Nunito_Sans({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const baloo = Baloo_2({
  subsets: ['latin'],
  variable: '--font-baloo',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://sohraniplay.online'),

  title: {
    default: 'SohraniPlay - Watch Latest Series & Movies Online',
    template: '%s | SohraniPlay',
  },

  description:
    'SohraniPlay offers an extensive collection of the latest series and movies for streaming. Enjoy high-quality video content and stay up-to-date with the best shows and films.',

  keywords: [
    'sohraniplay',
    'niaziplay',
    'plex',
    'movies online',
    'series streaming',
    'watch series',
    'movie streaming',
    'online entertainment',
    'HD movies',
    'TV shows',
    'watch films',
    'latest movies',
    'trending series',
    'watch online',
    'Salahuddin Ayyubi Series',
    'Kurulus Osman Season 5 in Urdu Subtitles',
    'Kurulus Osman Season 6 Urdu & English Subtitles',
    'Teskilat Season 4 Urdu Subtitles',
    'Mehmed: Fetihler Sultani - Urdu & English Subtitles',
    'Al Sancak | Sipahi',
    'Alparslan: Büyük Selçuklu',
    'Ates Kuslari',
    'Barbarosslar',
    'Destan',
    'Ertugrul Ghazi',
    'Keiki Sniper',
    'Kosem Sultan',
    'Mendirman Jaloliddin Khawarzam',
    'Mevlana Celaleddin Rumi',
    'Soz Series',
    'Sultan Abdulhamid',
    'Sultan Mehmat Fatih',
    'The Pit (Cukur)',
    'Turkish Dramas',
    'Yunus Emre',
    'Turkish series with Urdu subtitles',
    'watch Turkish dramas online',
    'historical Turkish series in Urdu',
    'Ottoman Empire series with English subtitles',
    'Islamic history dramas in Urdu',
    'Turkish action series with Urdu dubbing',
    'latest Turkish series 2024',
    'Urdu dubbed Turkish historical dramas',
    'stream Turkish series in HD',
    'family-friendly Turkish dramas',
    'Turkish war series with Urdu subtitles',
    'best Turkish series to watch online',
    'Turkish dramas based on true stories',
    'top-rated Turkish series in Urdu',
    'Turkish romantic dramas with English subtitles',
    'Turkish thriller series in Urdu',
    'online streaming of Turkish historical series',
    'Turkish series with dual subtitles',
    'popular Turkish dramas in Pakistan',
    'Turkish series episodes in Urdu',
    'best streaming platforms for Turkish series',
    'online education games for kids',
    'top adventure games for adults',
    'fitness and health articles',
    'latest technology news articles',
    'financial advice for families',
    'home improvement articles',
    'educational articles for students',
    'html5 games',
    'games for children',
  ],

  authors: [{ name: 'SohraniPlay' }],
  creator: 'SohraniPlay',
  publisher: 'SohraniPlay',

  alternates: {
    canonical: 'https://sohraniplay.online',
  },

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://sohraniplay.online',
    siteName: 'SohraniPlay',
    title: 'SohraniPlay - Watch the Latest Series & Movies Online',
    description:
      'Discover and stream the latest movies and series at SohraniPlay. Enjoy endless entertainment with high-quality streaming options.',
    images: [
      {
        url: '/poster.webp',
        width: 1200,
        height: 630,
        alt: 'SohraniPlay - Latest Series & Movies',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'SohraniPlay - Series & Movies Streamer',
    description:
      'Stream the latest movies and series on SohraniPlay. Your go-to destination for online entertainment.',
    images: ['/poster.webp'],
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: [
      {
        url: '/favicon-32x32.png',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        url: '/favicon-16x16.png',
        sizes: '16x16',
        type: 'image/png',
      },
    ],
    apple: '/apple-touch-icon.png',
    other: [
      {
        rel: 'manifest',
        url: '/site.webmanifest',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${baloo.variable}`}
    >
      <head>
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-9N3FYE0EFE"
          strategy="afterInteractive"
        />

        <Script
          id="google-analytics"
          strategy="afterInteractive"
        >
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-9N3FYE0EFE');
          `}
        </Script>

        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7103377503483976"
          crossOrigin="anonymous"
        />
      </head>

      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <WatchlistProvider>
          <div className="flex min-h-screen flex-col">

            <Navbar />

            <main className="flex-1">
            <AuthProvider>
              {children}
            </AuthProvider>
            </main>

            <Footer />
          </div>
        </WatchlistProvider>
      </body>
    </html>
  );
}

