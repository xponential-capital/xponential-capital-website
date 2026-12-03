import { listImages, storageMode } from "@/lib/admin/storage";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export const metadata = { title: "Images" };

export default function MediaPage() {
  const images = listImages().filter((i) => !i.url.startsWith("/admin/"));
  return (
    <div>
      <header className="adm-head">
        <div>
          <h1>Images</h1>
          <p className="adm-muted">
            {images.length} images. Upload here, then pick them from any page editor.
            {storageMode === "github" && " New uploads appear in this list after the site updates."}
          </p>
        </div>
      </header>
      <MediaLibrary images={images.map(({ url, size }) => ({ url, size }))} />
    </div>
  );
}
