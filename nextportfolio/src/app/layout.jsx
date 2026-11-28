import './globals.css';
import NavButton from './components/NavButton';
import { ThemeProvider } from "./context/ThemeContext";
import { just_Another_Hand, inter } from './font/fonts';

const siteTitle = "Andrew Larson's Portfolio";
const siteDescription =
  "Andrew Larson's developer portfolio: full-stack web and mobile projects, with screenshots and write-ups of what I built.";

// The Open Graph and Twitter tags make the link preview card in Discord, iMessage, Slack and similar apps.
// public/og.jpg is made by `npm run og`. metadataBase turns the image path into the full address those apps need.
export const metadata = {
  metadataBase: new URL('https://a-a-larson.github.io'),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    type: 'website',
    siteName: siteTitle,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: '/og.jpg',
        width: 1200,
        height: 630,
        alt: 'Andrew Larson holding the top of the web page, with the greeting "Hi, I\'m Andrew Larson"',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/og.jpg'],
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`bg-lightBG text-lightTxtClr dark:bg-darkBG dark:text-darkTxtClr ${just_Another_Hand.variable} ${inter.variable}`}>
      <head>
        <meta name='viewport' content='width=device-width, initial-scale=1.0' />
        <link rel="icon" href="/favicon.ico" sizes="any" />        
      </head>
      <body>          
        <ThemeProvider>       
          <NavButton /> 
          {children} 
        </ThemeProvider>  
      </body>      
    </html>
  )
}
