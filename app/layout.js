import { Bebas_Neue, Inter, Noto_Sans_Malayalam } from 'next/font/google'
import RegisterSW from '@/components/RegisterSW'
import './globals.css'

// next/font serves the fonts from our own domain: no layout jump and no
// request to Google from the viewer's phone.
const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const malayalam = Noto_Sans_Malayalam({ weight: ['400', '500'], subsets: ['malayalam'], variable: '--font-malayalam' })

export const metadata = {
  title: 'Shot Ready: Call Sheets',
  description: 'Build a film call sheet in minutes and share it to every phone on set.',
  applicationName: 'Shot Ready',
  icons: {
    icon: '/icons/icon.svg',
    apple: '/icons/apple-touch-icon.png',
  },
  // iPhone: open full screen from the home screen, with a dark status bar.
  appleWebApp: {
    capable: true,
    title: 'Shot Ready',
    statusBarStyle: 'black-translucent',
  },
}

export const viewport = {
  themeColor: '#0B0B0C',
  // Lets the bottom tab bar sit above the iPhone home indicator.
  viewportFit: 'cover',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${bebas.variable} ${inter.variable} ${malayalam.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <RegisterSW />
      </body>
    </html>
  )
}
