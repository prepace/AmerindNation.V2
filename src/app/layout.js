import "./globals.css";
import "./planning.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const title = "Amerind Nation | Planning for Public and Private Organizations";
const description = "Native-owned planning for Tribal, state, and local governments, for-profit companies, and nonprofits. Choose your areas and build your proposal.";
const planningImage = "/solarFarm.jpeg";

export const metadata = {
  metadataBase: new URL("https://www.amerindnation.com"),
  title: { default: title, template: "%s | Amerind Nation" },
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Amerind Nation",
    images: [
      {
        url: planningImage,
        width: 1200,
        height: 630,
        alt: "Solar panels and wind turbines across open fields",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [planningImage],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className="pd-site min-h-full flex flex-col antialiased">
        <a className="pd-skip" href="#main-content">Skip to content</a>
        <Navigation />
        <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
