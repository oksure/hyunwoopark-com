import Provider from "./provider"
import Script from "next/script"
import type { Metadata, Viewport } from "next"
import { Roboto } from "next/font/google"
import { jsonLd } from "../src/lib/machine-profile"

const roboto = Roboto({
  subsets: ["latin"],
  weight: ['400', '700'],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://hyunwoopark.com"),
  title: {
    default: "Hyunwoo Park - Seoul National University",
    template: "%s | Hyunwoo Park",
  },
  description: "Hyunwoo Park is a Professor at Seoul National University. Research on AI and organizations, human–AI interaction, visual analytics, and causal and graph-based learning.",
  authors: [{ name: "Hyunwoo Park" }],
  alternates: {
    canonical: "/",
    types: { "text/plain": [{ url: "/llms.txt", title: "Profile for language models" }, { url: "/llms-full.txt", title: "Full CV as text" }] },
  },
  openGraph: {
    type: "website",
    siteName: "Hyunwoo Park",
    title: "Hyunwoo Park - Seoul National University",
    description: "Professor, Seoul National University. Research on AI and organizations, human–AI interaction, and learning and evaluation in complex systems.",
    url: "https://hyunwoopark.com",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Hyunwoo Park - Seoul National University",
    description: "Professor, Graduate School of Data Science, Seoul National University.",
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={roboto.className} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()) }}
        />
      </head>
      <body>
        <Provider>{children}</Provider>
        <Script
          src="https://umami.hwpark.net/script.js"
          data-website-id="543f70de-f25c-443c-b307-ad595feea524"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
