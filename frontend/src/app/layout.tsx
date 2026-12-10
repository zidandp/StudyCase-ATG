import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { UserRoleProvider } from '@/context/UserRoleContext';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import { Navbar } from '@/components/Navbar';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { QuickCheckoutBar } from '@/components/QuickCheckoutBar';
import { CartDrawer } from '@/components/CartDrawer';
import { OrderConfirmationModal } from '@/components/OrderConfirmationModal';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DapurMama — Kue Rumahan & Cookies',
  description:
    'Katalog kue rumahan DapurMama: kue kering premium, soft cookies, brownies panggang, dan hampers spesial.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#FAF5EE] text-[#241610]">
        <UserRoleProvider>
          <ToastProvider>
            <CartProvider>
              <Navbar />
              <main className="flex-1 pb-40 md:pb-24">{children}</main>
              <footer className="hidden border-t border-[#E7DDD2] bg-[#FAF5EE] py-6 md:block">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#6E5649] sm:flex-row sm:px-6 lg:px-8">
                  <p className="font-display font-semibold text-[#241610]">
                    DapurMama · Kue Rumahan &amp; Cookies
                  </p>
                  <p>Dipanggang segar setiap pagi · Stok harian terbatas</p>
                </div>
              </footer>
              <QuickCheckoutBar />
              <MobileBottomNav />
              <CartDrawer />
              <OrderConfirmationModal />
            </CartProvider>
          </ToastProvider>
        </UserRoleProvider>
      </body>
    </html>
  );
}
