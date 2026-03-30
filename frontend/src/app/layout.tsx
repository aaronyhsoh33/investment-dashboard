import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import './globals.css';

const Providers = dynamic(
  () => import('@/components/Providers').then((mod) => mod.Providers),
  { ssr: false },
);

export const metadata: Metadata = {
  title: 'Investment Dashboard',
  description: 'View your tokenized fund holdings and submit redemption requests',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
