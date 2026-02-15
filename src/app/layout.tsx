import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Dr. Brace Elite™ Knee Brace | Walk, Move & Live Without Knee Discomfort',
  description: 'Doctor-designed knee brace with side stabilizers & patella gel pads. Amazon\'s #2 Best-Seller. Trusted by 9,500+ Americans. FSA/HSA eligible. 180-Day Guarantee.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
