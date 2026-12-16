import "./globals.css";
import { AuthProvider } from "../components/AuthContext";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import Boot from "../components/Boot";

const URL_ = "https://kharistemple.vercel.app"; // change to the real domain later
export const metadata = {
  metadataBase: new URL(URL_),
  title: {
    default: "ICGC Kharis Temple | Church in New Site, Accra",
    template: "%s | ICGC Kharis Temple",
  },
  description:
    "ICGC Kharis Temple, a church in New Site, Kokrobite, Accra. Join us on Sundays, Wednesdays and Fridays.",
  openGraph: {
    title: "ICGC Kharis Temple",
    description: "Shaping Visions, Raising Champions. Church in Accra, Ghana.",
    type: "website",
    locale: "en_GH",
    images: ["/logo.png"],
  },
};
const h = (day, opens, closes) => ({
  "@type": "OpeningHoursSpecification",
  dayOfWeek: day,
  opens,
  closes,
});
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Church",
  name: "ICGC Kharis Temple",
  url: URL_,
  image: URL_ + "/logo.png",
  parentOrganization: {
    "@type": "Organization",
    name: "International Central Gospel Church",
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "Kokrobite Street, New Site",
    addressLocality: "Accra",
    addressCountry: "GH",
  },
  openingHoursSpecification: [
    h("Sunday", "09:00", "11:30"),
    h("Wednesday", "19:00", "20:00"),
    h("Friday", "19:00", "20:00"),
  ],
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Boot />
        <AuthProvider>
          <div className="site-shell" id="top">
            <Nav />
            <div className="site-main">{children}</div>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
