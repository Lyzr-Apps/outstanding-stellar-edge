import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Lyzr Security Policy Assistant',
  description: 'Instant answers to Lyzr security policies, compliance standards, and data protection measures',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
