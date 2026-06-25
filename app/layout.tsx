import type { Metadata } from 'next'
import { ThemeProvider } from 'next-themes'
import { Providers } from '@/components/layout/Providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'GuideConnect — Connect with Local Soul',
  description: 'Discover curated experiences, hand-picked hotels and local experts.',
}

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
