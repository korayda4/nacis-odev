import type { Metadata } from 'next'
import { Inter, Orbitron, Fira_Code } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
  display: 'swap',
})

const firaCode = Fira_Code({
  subsets: ['latin'],
  variable: '--font-fira-code',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Matematiks — Sayılar Dünyası',
  description: '8. Sınıf Matematik: Kareköklü, Ondalık, Kesirli ve Tam Sayıları Karşılaştır',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${orbitron.variable} ${firaCode.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f1f5f9] text-slate-900 overflow-x-hidden">
        {children}
      </body>
    </html>
  )
}
