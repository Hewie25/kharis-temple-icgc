import fs from "fs";
import path from "path";
import Gallery from "../../views/Gallery";
export const metadata = {
  title: "Gallery",
  description: "Photos from our church family at ICGC Kharis Temple.",
};
// Put photos in public/gallery. Captions match the end of the file name, e.g. "(4).jpg".
const captions = {
  "(4).jpg": "A voice raised in praise",
  "(5).jpg": "Together in one moment",
  "(6).jpg": "Voices joined in worship",
  "(7).jpg": "Joy that moves",
  "(8).jpg": "A heart lifted in worship",
  "(9).jpg": "The music behind the moment",
};
export default function Page() {
  const dir = path.join(process.cwd(), "public/gallery");
  const files = fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => /\.jpe?g$/i.test(f))
        .sort()
    : [];
  const photos = files.map((f) => {
    const title =
      Object.entries(captions).find(([s]) => f.endsWith(s))?.[1] ??
      "A quiet moment of devotion";
    return {
      src: "/gallery/" + encodeURIComponent(f),
      title,
      alt: `Kharis Temple celebrating eight years: ${title}`,
    };
  });
  return <Gallery photos={photos} />;
}
