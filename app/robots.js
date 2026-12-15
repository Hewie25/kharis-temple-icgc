export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/dashboard" },
    sitemap: "https://kharistemple.vercel.app/sitemap.xml",
  };
}
