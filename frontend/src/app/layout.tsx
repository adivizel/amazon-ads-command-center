import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";
import { FiltersProvider } from "@/lib/context";
import { ToastProvider } from "@/components/toast";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ad Command Center · Amazon PPC",
  description: "Amazon Ads Command Center — Premium PPC Management Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-[#08080d] text-white`}>
        <FiltersProvider>
          <ToastProvider>
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 min-w-0 ml-0 md:ml-16 lg:ml-[260px] p-4 sm:p-6 pt-16 md:pt-6 transition-[margin] duration-300 overflow-x-hidden">
                <TopBar />
                {children}
              </main>
            </div>
          </ToastProvider>
        </FiltersProvider>
      </body>
    </html>
  );
}
