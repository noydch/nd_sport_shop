import type { Metadata, Viewport } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { AuthProvider } from '@/lib/auth-context';
import '@/index.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'ND SPORTWEAR - ອອກແບບແລະຜະລິດເສື້ອພິມລາຍ เสื้อกีฬาและทีมงาน',
  description: 'Custom sublimation sports jerseys and teamwear manufacturer with high-quality breathable fabric.',
  icons: {
    icon: [
      { url: '/images/nd-logo.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/images/nd-logo.png',
    apple: '/images/nd-logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="lo" className="scroll-smooth" suppressHydrationWarning>
      <head suppressHydrationWarning>
        <link rel="icon" href="/images/nd-logo.png" type="image/png" />
        <link rel="shortcut icon" href="/images/nd-logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/images/nd-logo.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Kanit:ital,wght@0,300;0,400;0,600;0,700;0,800;1,700&family=Noto+Sans+Lao:wght@300;400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-slate-50 text-slate-800 antialiased selection:bg-brand-blue selection:text-white min-h-screen flex flex-col font-sans overflow-x-hidden w-full max-w-full">
        <AuthProvider>
          <LanguageProvider>
            <Navbar />
            <main className="flex-1 w-full max-w-full overflow-x-hidden">{children}</main>
            <Footer />
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
