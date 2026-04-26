import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/lib/contexts/auth-context'
import { JobsProvider } from '@/lib/contexts/jobs-context'
import { WalletProvider } from '@/lib/contexts/wallet-context'
import { AdminProvider } from '@/lib/contexts/admin-context'
import { ModeratorProvider } from '@/lib/contexts/moderator-context'
import { MessagingProvider } from '@/lib/contexts/messaging-context'
import { ReportsProvider } from '@/lib/contexts/reports-context'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Skill Bridge - Freelance Marketplace',
  description: 'Connect skilled freelancers with companies. Post jobs, find talent, and build projects on Skill Bridge.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased">
        <AuthProvider>
          <ReportsProvider>
            <AdminProvider>
              <ModeratorProvider>
                <JobsProvider>
                  <WalletProvider>
                    <MessagingProvider>
                      {children}
                    </MessagingProvider>
                  </WalletProvider>
                </JobsProvider>
              </ModeratorProvider>
            </AdminProvider>
          </ReportsProvider>
        </AuthProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
