import type { Metadata } from 'next';
import { Bricolage_Grotesque, Manrope } from 'next/font/google';
import { Toaster } from 'sonner';
import { SessionProvider } from '@/components/session-provider';
import './globals.css';

const manrope = Manrope({ variable: '--font-manrope', subsets: ['latin'] });
const bricolage = Bricolage_Grotesque({ variable: '--font-bricolage', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Internly', template: '%s · Internly' },
  description: 'Internships for verified university students.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${manrope.variable} ${bricolage.variable}`}>
      <body>
        <SessionProvider>{children}</SessionProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            classNames: {
              toast: 'font-sans! rounded-md! border-line! text-ink! shadow-overlay!',
              title: 'text-body-s! font-medium!',
              success: '[&_[data-icon]]:text-success',
              error: '[&_[data-icon]]:text-danger',
            },
          }}
        />
      </body>
    </html>
  );
}
