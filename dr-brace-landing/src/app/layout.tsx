import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dr. Brace Elite Knee Brace – StabiliFlex Technology",
  description:
    "Premium knee support with StabiliFlex Technology. 22K+ 5-star reviews. FSA/HSA eligible. 180-day money-back guarantee.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
