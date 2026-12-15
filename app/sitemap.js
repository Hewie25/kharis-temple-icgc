const paths = [
  "",
  "about",
  "services",
  "events",
  "gallery",
  "contact",
  "recordings",
  "testimonies",
  "quiz",
  "give",
];
export default function sitemap() {
  return paths.map((p) => ({ url: "https://kharistemple.vercel.app/" + p }));
}
