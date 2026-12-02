
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "KasirKu",
    short_name: "KasirKu",
    description: "Aplikasi kasir dan manajemen transaksi",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#059669",
    icons: [
      {
        src: "/images/kasir-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/kasir-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    screenshots: [
      {
        src: "/images/screenshot-desktop.png",
        sizes: "1280x720",
        type: "image/png",
        form_factor: "wide",
        label: "Tampilan KasirKu pada desktop",
      },
      {
        src: "/images/screenshot-mobile.png",
        sizes: "390x844",
        type: "image/png",
        label: "Tampilan KasirKu pada mobile",
      },
    ],
  };
}
