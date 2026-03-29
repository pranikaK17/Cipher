import type { Metadata } from 'next'
import '../globals.css'

export const metadata: Metadata = {
  title: 'Cipher Dashboard',
  description: 'Live fact-checking verification stats from Cipher backend',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
