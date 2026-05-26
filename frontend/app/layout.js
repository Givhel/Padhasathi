import './globals.css'

export const metadata = {
  title: 'Padhasathi — Daily Class. Daily Practice. Daily Growth.',
  description: 'Nepal\'s #1 platform for Grade XI & XII exam practice. Convert classroom notes into curriculum-aligned CEE, IOE & Board exam questions.',
  keywords: 'Nepal, CEE, IOE, NEB, Board exam, Grade 11, Grade 12, practice, MCQ, Padhasathi',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
