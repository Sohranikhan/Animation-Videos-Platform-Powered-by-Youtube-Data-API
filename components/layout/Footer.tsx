import Link from 'next/link';
import { Github, Play, Twitter, Youtube } from 'lucide-react';

const FOOTER_SECTIONS = [
  {
    title: 'Discover',
    links: [
      { href: '/movies', label: 'Movies' },
      { href: '/genres', label: 'Genres' },
      { href: '/trailers', label: 'Trailers' },
      { href: '/sitemap.xml', label: 'Sitemap' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/faq', label: 'FAQ' },
      { href: '/terms-conditions', label: 'Terms and Conditions' },
      { href: '/disclaimer', label: 'Disclaimer' },
      { href: '/privacy-policy', label: 'Privacy Policy' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background-elevated">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Play className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-bold">
                Sohrani<span className="text-gradient">Play</span>
              </span>
            </Link>
            <p className="mt-4 max-w-md text-base text-foreground">
              SohraniPlay is a premium animation movie discovery platform. Explore
              trending, popular, and upcoming animated films, watch official
              trailers, and build your personal watchlist.
            </p>
            <p className="mt-4 max-w-md text-base text-foreground/70">
              Movie trailers are embedded from YouTube. All movie rights belong
              to their respective owners. SohraniPlay does not host or stream any
              video content.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground transition-colors hover:text-foreground"
                aria-label="Twitter"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground transition-colors hover:text-foreground"
                aria-label="YouTube"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground transition-colors hover:text-foreground"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title}>
              <h3 className="mb-4 text-base font-semibold text-foreground">
                {section.title}
              </h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-base text-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-border/60 pt-6">
          <p className="text-center text-base text-foreground">
            &copy; {new Date().getFullYear()} SohraniPlay. All rights reserved.
            Movie data and trailers are property of their respective owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
