import fs from "fs";
import path from "path";
import Gallery from "../../views/Gallery";
export const metadata = {
  title: "Gallery",
  description: "Photos from our church family at ICGC Kharis Temple.",
};
// Captions match the end of the file name, e.g. "(4).jpg".
const captions = {
  "(4).jpg": "A voice raised in praise",
  "(5).jpg": "Together in one moment",
  "(6).jpg": "Voices joined in worship",
  "(7).jpg": "Joy that moves",
  "(8).jpg": "A heart lifted in worship",
  "(9).jpg": "The music behind the moment",
};
export default function Page() {
  const publicDir = path.join(process.cwd(), "public");
  const galleryDir = path.join(publicDir, "gallery");
  const galleryPhotos = fs.existsSync(galleryDir)
    ? fs
        .readdirSync(galleryDir)
        .filter((file) => /\.jpe?g$/i.test(file))
        .map((file) => ({ file, src: `/gallery/${encodeURIComponent(file)}` }))
    : [];
  const rootPhotos = fs
    .readdirSync(publicDir)
    .filter((file) => /^Celebrating.*\.jpe?g$/i.test(file))
    .map((file) => ({ file, src: `/${encodeURIComponent(file)}` }));
  const photos = [...galleryPhotos, ...rootPhotos]
    .sort((a, b) => a.file.localeCompare(b.file))
    .map(({ file, src }) => {
      const title =
        Object.entries(captions).find(([suffix]) =>
          file.endsWith(suffix),
        )?.[1] ?? "A quiet moment of devotion";
      return {
        src,
        title,
        alt: `Kharis Temple celebrating eight years: ${title}`,
      };
    });
  return <Gallery photos={photos} />;
}
